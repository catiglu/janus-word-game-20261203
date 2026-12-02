// JANUS game world: state, board generation, scoring, word validation.
const WORDS = window.WORDS;

const SIZE = 4;
const TILE_COUNT = SIZE * SIZE;
const GAME_SECONDS = 150;

// Deterministic PRNG so a board can be replayed/verified.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Letter frequencies tuned for English word games (Blauel-style weights).
const LETTERS = [
  ["a", 9], ["b", 2], ["c", 3], ["d", 4], ["e", 13], ["f", 2], ["g", 3], ["h", 4],
  ["i", 8], ["j", 1], ["k", 1], ["l", 4], ["m", 3], ["n", 7], ["o", 8], ["p", 2],
  ["q", 1], ["r", 7], ["s", 7], ["t", 9], ["u", 4], ["v", 1], ["w", 2], ["x", 1],
  ["y", 2], ["z", 1],
];
const BAG = LETTERS.flatMap(([ch, n]) => Array(n).fill(ch));

const VOWELS = "aeiou".split("");

function pick(rand, arr) {
  return arr[Math.floor(rand() * arr.length)];
}

// Build a 4x4 board of double-faced tiles. Vowels are never paired with vowels
// so every tile offers a consonant/vowel choice.
function makeBoard(seed) {
  const rand = mulberry32(seed);
  const tiles = [];
  for (let i = 0; i < TILE_COUNT; i++) {
    let a = pick(rand, BAG);
    let b = pick(rand, BAG);
    if (VOWELS.includes(a) && VOWELS.includes(b)) {
      b = pick(rand, BAG.filter((c) => !VOWELS.includes(c)));
    }
    tiles.push({ a, b, used: false });
  }
  return tiles;
}

function makeDictionary() {
  const set = new Set(WORDS);
  return {
    has(word) {
      return word.length >= 3 && set.has(word);
    },
    size: set.size,
  };
}

// Points: length-based with a bonus for using a tile's hidden face.
function scoreWord(word, hiddenUsed) {
  const len = word.length;
  let base = len <= 4 ? len * 1 : len === 5 ? 8 : len === 6 ? 12 : len === 7 ? 18 : 25;
  return base + (hiddenUsed > 0 ? hiddenUsed * 2 : 0);
}

function createGame(seed = Date.now() % 2147483647) {
  const dict = makeDictionary();
  const tiles = makeBoard(seed);
  return {
    seed,
    dict,
    tiles,
    selection: [], // [{tile, face}]
    found: [], // [{word, score, hidden}]
    score: 0,
    timeLeft: GAME_SECONDS,
    over: false,
  };
}

// Face a tile currently shows (a unless flipped).
function faceOf(tile) {
  return tile.flipped ? tile.b : tile.a;
}

function otherFace(tile) {
  return tile.flipped ? tile.a : tile.b;
}

function currentWord(game) {
  return game.selection.map((s) => s.letter).join("");
}

function toggleFlip(game, index) {
  const tile = game.tiles[index];
  if (tile.used) return false;
  tile.flipped = !tile.flipped;
  return true;
}

function addTile(game, index, face) {
  const tile = game.tiles[index];
  if (tile.used || game.over) return false;
  if (game.selection.some((s) => s.tile === index)) return false;
  if (face !== faceOf(tile)) {
    if (face !== otherFace(tile)) return false;
    tile.flipped = !tile.flipped; // auto-flip to the requested face
  }
  game.selection.push({ tile: index, letter: face, hidden: face === tile.b });
  return true;
}

function undoTile(game) {
  const s = game.selection.pop();
  if (!s) return false;
  return true;
}

function clearSelection(game) {
  game.selection = [];
}

function submitWord(game) {
  const word = currentWord(game);
  if (word.length < 3) return { ok: false, reason: "too short" };
  if (game.found.some((f) => f.word === word)) return { ok: false, reason: "already found" };
  if (!game.dict.has(word)) return { ok: false, reason: "not a word" };
  const hidden = game.selection.filter((s) => s.hidden).length;
  const score = scoreWord(word, hidden);
  const usedIdx = game.selection.map((s) => s.tile);
  // Spent tiles are replaced with fresh double-faced tiles, so the board
  // never runs dry — the core JANUS loop.
  const rand = mulberry32((game.seed ^ (game.found.length * 2654435761)) >>> 0);
  usedIdx.forEach((i) => {
    game.tiles[i] = rollTile(rand);
  });
  game.found.push({ word, score, hidden });
  game.score += score;
  // Longer words buy back a little time.
  if (word.length >= 5) game.timeLeft = Math.min(game.timeLeft + word.length - 3, GAME_SECONDS);
  game.selection = [];
  return { ok: true, word, score, hidden };
}

// Roll one consonant/vowel double-faced tile.
function rollTile(rand) {
  let a = pick(rand, BAG);
  let b = pick(rand, BAG);
  if (VOWELS.includes(a) && VOWELS.includes(b)) {
    b = pick(rand, BAG.filter((c) => !VOWELS.includes(c)));
  }
  return { a, b, used: false };
}

// Reroll the tiles that are not part of the current word. Score, found words
// and the clock all carry over — a bad board is never a dead end.
function shuffleBoard(game) {
  if (game.over) return false;
  const keep = new Set(game.selection.map((s) => s.tile));
  const rand = mulberry32((game.seed ^ 0x9e3779b9 ^ (game.shuffleCount * 40503)) >>> 0);
  for (let i = 0; i < game.tiles.length; i++) {
    if (!keep.has(i)) game.tiles[i] = rollTile(rand);
  }
  game.shuffleCount = (game.shuffleCount || 0) + 1;
  return true;
}

function endGame(game) {
  game.over = true;
  game.selection = [];
}

function longestFound(game) {
  return game.found.reduce((best, f) => (f.word.length > (best?.word.length || 0) ? f : best), null);
}

function bestFound(game) {
  return game.found.reduce((best, f) => (f.score > (best?.score || 0) ? f : best), null);
}

// Classic-script namespace: everything the other files need is on window.
Object.assign(window, {
  mulberry32, TILE_COUNT, GAME_SECONDS, faceOf, otherFace, rollTile,
  createGame, addTile, undoTile, clearSelection, currentWord, submitWord,
  shuffleBoard, endGame, longestFound, bestFound, makeDictionary,
});
