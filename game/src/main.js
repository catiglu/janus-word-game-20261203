(function () {
// JANUS main: wires screens, input, and the game loop.
// Classic scripts: world.js/render.js expose their API on window.
const {
  createGame, addTile, undoTile, clearSelection, submitWord, shuffleBoard, endGame,
  GAME_SECONDS, faceOf, otherFace, makeDictionary,
  renderBoard, markSelection, renderWord, renderHud, renderFound, renderEnd,
} = window;

const $ = (sel) => document.querySelector(sel);

const els = {
  board: $("#board"),
  word: $("#word"),
  score: $("#score"),
  time: $("#time"),
  count: "#found-count",
  found: $("#found-list"),
  submit: $("#btn-submit"),
  clear: $("#btn-clear"),
  undo: $("#btn-undo"),
  shuffle: $("#btn-shuffle"),
  start: $("#screen-start"),
  game: $("#screen-game"),
  how: $("#screen-how"),
  end: $("#screen-end"),
  finalScore: $("#final-score"),
};

let game = null;
let message = null;
let timer = null;
// Debug hook so the browser console (and test scripts) can inspect the round.
window.__game = () => game;

function show(screen) {
  [els.start, els.game, els.how, els.end].forEach((s) => s.classList.add("hidden"));
  screen.classList.remove("hidden");
}

function newGame() {
  game = createGame();
  message = null;
  renderBoard(game, els.board);
  refresh();
  show(els.game);
  clearInterval(timer);
  let last = performance.now();
  timer = setInterval(() => {
    const now = performance.now();
    game.timeLeft -= (now - last) / 1000;
    last = now;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      finish();
    }
    refreshHud();
  }, 250);
}

function refresh() {
  markSelection(game, els.board);
  renderWord(game, els.word, message);
  renderFound(game, els.found);
  refreshHud();
}

function refreshHud() {
  renderHud(game, els.score, els.time, document.querySelector(els.count));
}

function finish() {
  clearInterval(timer);
  endGame(game);
  renderEnd(game, els.end);
  show(els.end);
}

function flash(kind, text) {
  message = { kind, text };
  renderWord(game, els.word, message);
  clearTimeout(flash.t);
  flash.t = setTimeout(() => {
    message = null;
    renderWord(game, els.word, message);
  }, 1400);
}

// --- input ---

els.board.addEventListener("click", (e) => {
  const tile = e.target.closest(".tile");
  if (!tile || !game || game.over) return;
  const i = Number(tile.dataset.index);
  // Click the small corner letter (back face) to use the hidden face.
  const useBack = e.target.classList.contains("back");
  const letter = useBack ? otherFace(game.tiles[i]) : faceOf(game.tiles[i]);
  if (addTile(game, i, letter)) {
    message = null;
    refresh();
  }
});

els.board.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  const tile = e.target.closest(".tile");
  if (!tile || !game || game.over) return;
  const i = Number(tile.dataset.index);
  const t = game.tiles[i];
  if (t.used) return;
  t.flipped = !t.flipped;
  refresh();
});

els.submit.addEventListener("click", () => {
  if (!game || game.over) return;
  const res = submitWord(game);
  if (res.ok) {
    flash("good", `+${res.score}${res.hidden ? " (hidden ✦)" : ""}`);
    renderBoard(game, els.board);
  } else {
    flash("bad", res.reason === "too short" ? "min 3 letters" : res.reason === "already found" ? "already found" : "not in dictionary");
  }
  refresh();
});

els.clear.addEventListener("click", () => {
  if (!game) return;
  clearSelection(game);
  message = null;
  refresh();
});

els.undo.addEventListener("click", () => {
  if (!game) return;
  undoTile(game);
  message = null;
  refresh();
});

els.shuffle.addEventListener("click", () => {
  if (!game || game.over) return;
  if (shuffleBoard(game)) {
    message = null;
    renderBoard(game, els.board);
    refresh();
  }
});

document.addEventListener("keydown", (e) => {
  if (!game || game.over) return;
  if (e.key === "Enter") {
    els.submit.click();
    return;
  }
  if (e.key === "Backspace") {
    e.preventDefault();
    undoTile(game);
    message = null;
    refresh();
    return;
  }
  if (e.key === "Escape") {
    clearSelection(game);
    message = null;
    refresh();
    return;
  }
  const ch = e.key.toLowerCase();
  if (ch.length === 1 && ch >= "a" && ch <= "z") {
    // First unused tile showing this letter on either face.
    for (let i = 0; i < game.tiles.length; i++) {
      const t = game.tiles[i];
      if (t.used || game.selection.some((s) => s.tile === i)) continue;
      if (faceOf(t) === ch) { addTile(game, i, ch); message = null; refresh(); return; }
    }
    for (let i = 0; i < game.tiles.length; i++) {
      const t = game.tiles[i];
      if (t.used || game.selection.some((s) => s.tile === i)) continue;
      if (otherFace(t) === ch) { addTile(game, i, ch); message = null; refresh(); return; }
    }
  }
});

$("#btn-start").addEventListener("click", newGame);
$("#btn-how").addEventListener("click", () => show(els.how));
$("#btn-how-back").addEventListener("click", () => show(els.start));
$("#btn-again").addEventListener("click", newGame);

// Live "how to play" hints on the start screen.
document.querySelector("#dict-count").textContent = `Dictionary: ${makeDictionary().size} words.`;

})();
