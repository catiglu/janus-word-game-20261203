(function () {
// JANUS rendering: builds and updates the DOM from game state.
const { faceOf, otherFace, currentWord } = window;

function renderBoard(game, root) {
  root.innerHTML = "";
  game.tiles.forEach((tile, i) => {
    const el = document.createElement("button");
    el.className = "tile" + (tile.used ? " used" : "");
    el.dataset.index = i;
    el.type = "button";
    el.setAttribute("aria-label", `tile ${i + 1}: ${faceOf(tile)} or ${otherFace(tile)}`);
    const front = document.createElement("span");
    front.className = "face front";
    front.textContent = faceOf(tile);
    const back = document.createElement("span");
    back.className = "face back";
    back.textContent = otherFace(tile);
    el.append(front, back);
    root.appendChild(el);
  });
  markSelection(game, root);
}

function markSelection(game, root) {
  const order = {};
  game.selection.forEach((s, n) => {
    order[s.tile] = n + 1;
  });
  root.querySelectorAll(".tile").forEach((el) => {
    const i = Number(el.dataset.index);
    el.classList.toggle("selected", i in order);
    el.classList.toggle("flipped", !!game.tiles[i].flipped);
    el.style.counterReset = "none";
    el.dataset.order = order[i] || "";
  });
}

function renderWord(game, el, message) {
  const letters = game.selection.map((s, i) => {
    const span = document.createElement("span");
    span.className = "wletter" + (s.hidden ? " hidden" : "");
    span.textContent = s.letter;
    span.title = s.hidden ? "hidden face" : "front face";
    return span;
  });
  el.replaceChildren(...letters);
  if (message) {
    const msg = document.createElement("span");
    msg.className = "word-msg " + message.kind;
    msg.textContent = message.text;
    el.appendChild(msg);
  }
}

function renderHud(game, scoreEl, timeEl, countEl) {
  scoreEl.textContent = game.score;
  const m = String(Math.floor(game.timeLeft / 60)).padStart(2, "0");
  const s = String(game.timeLeft % 60).padStart(2, "0");
  timeEl.textContent = `${m}:${s}`;
  timeEl.classList.toggle("low", game.timeLeft <= 30);
  countEl.textContent = game.found.length;
}

function renderFound(game, el) {
  el.replaceChildren(
    ...[...game.found]
      .reverse()
      .map((f) => {
        const li = document.createElement("li");
        const w = document.createElement("span");
        w.className = "fw";
        w.textContent = f.word;
        const sc = document.createElement("span");
        sc.className = "fs";
        sc.textContent = `+${f.score}` + (f.hidden ? " ✦" : "");
        li.append(w, sc);
        return li;
      })
  );
}

function renderEnd(game, screen) {
  const longest = game.found.reduce((a, b) => (b.word.length > a.word.length ? b : a), { word: "—", score: 0 });
  const best = game.found.reduce((a, b) => (b.score > a.score ? b : a), { word: "—", score: 0 });
  screen.querySelector("#final-score").textContent = game.score;
  screen.querySelector("#final-words").textContent = game.found.length;
  screen.querySelector("#final-best").textContent = best.word === "—" ? "—" : `${best.word} (+${best.score})`;
  screen.querySelector("#final-longest").textContent = longest.word === "—" ? "—" : `${longest.word} (${longest.word.length})`;
}

Object.assign(window, { renderBoard, markSelection, renderWord, renderHud, renderFound, renderEnd });

})();
