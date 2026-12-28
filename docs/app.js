// EduCore: one short course, two fictional learners, everything in the browser.
const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

const KEY = "educore.course.1";
const CHAPTERS = ["Hierarchy", "Composition", "Practice"];
const LETTERS = ["A", "B"];
const seed = () => ({
  resources: [
    {
      chapter: 0,
      title: "One clear message",
      body: "Start with one sentence that the audience should remember. Build your slide around that sentence, then remove details that compete with it.\n\nFor a registration poster, make the deadline the first thing a reader sees. Keep the location and the contact link together underneath.",
    },
    {
      chapter: 0,
      title: "A focal point",
      body: "A single change in size, color or shape can direct attention. In the example, every circle has equal weight except one. Your eye has a clear place to start.\n\nTry this on a dashboard. Give one important number a larger size, then let the labels and supporting figures take a quieter role.",
    },
    {
      chapter: 1,
      title: "Build a rhythm",
      body: "Repeating spacing and type sizes helps the eye predict where the next item will appear. Arrange three captions on the same baseline. Try doubling the gap before a new section to signal a change of subject.",
    },
    {
      chapter: 1,
      title: "Group related ideas",
      body: "The distance between two labels suggests how closely they belong together. Keep an illustration near its caption and use more space between topics. Check whether the groups still make sense when you blur your eyes.",
    },
    {
      chapter: 2,
      title: "Knowledge check",
      body: "Answer two questions. You can retry a question until the principle is clear.",
      quiz: true,
    },
  ],
  people: [
    { done: [0], answers: [], attempts: 0, current: 1 },
    { done: [], answers: [], attempts: 0, current: 0 },
  ],
});
const QUIZ = [
  {
    ask: "How would you highlight one deadline?",
    options: [
      "Make every label equally bold",
      "Increase the size of the deadline",
      "Add a new color to every word",
    ],
    right: 1,
    hint: "Use a single change to create a clear focal point.",
  },
  {
    ask: "What suggests a caption belongs to an image?",
    options: [
      "Placing them close together",
      "A large gap between them",
      "Unrelated fonts",
    ],
    right: 0,
    hint: "Spacing helps viewers identify a group.",
  },
];

/* ---------- saved state ---------- */
const count = (n, max) => Number.isInteger(n) && n >= 0 && n < max;
function valid(s) {
  const n = s?.resources?.length;
  return (
    n >= 5 &&
    s.resources.every(
      (r) =>
        count(r?.chapter, CHAPTERS.length) &&
        typeof r.title === "string" &&
        typeof r.body === "string",
    ) &&
    s.resources.filter((r) => r.quiz).length === 1 &&
    Array.isArray(s.people) &&
    s.people.length === LETTERS.length &&
    s.people.every(
      (p) =>
        Array.isArray(p?.done) &&
        p.done.every((i) => count(i, n)) &&
        new Set(p.done).size === p.done.length &&
        Array.isArray(p.answers) &&
        p.answers.length <= QUIZ.length &&
        Number.isInteger(p.attempts) &&
        count(p.current, n),
    )
  );
}
let state = seed();
let notice = "";
try {
  const saved = localStorage.getItem(KEY);
  if (saved) {
    let data;
    try {
      data = JSON.parse(saved);
    } catch {}
    if (valid(data)) state = data;
    else notice = "Saved progress could not be read, so the examples are back";
  }
} catch {
  sessionOnly();
}
function sessionOnly() {
  $("storage").textContent =
    "This browser blocks storage. Progress lasts until you close the tab.";
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    sessionOnly();
  }
}

let who = 0;
let teaching = false;
let wrong = null; // the last wrong answer, so it can be marked on the page
const learner = () => state.people[who];
const total = () => state.resources.length;
const score = (p) => Math.round((p.done.length / total()) * 100);

/* ---------- small feedback ---------- */
let timer;
function toast(message, undo) {
  const box = $("toast");
  box.textContent = message;
  if (undo) {
    const b = document.createElement("button");
    b.textContent = "Undo";
    b.onclick = () => {
      box.hidden = true;
      undo();
    };
    box.append(b);
  }
  box.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (box.hidden = true), undo ? 7000 : 3000);
}

/* ---------- the board: the same 36 dots teach the whole course ----------
   They travel from one lesson to the next, spell the quiz, and end as a result. */
const LIME = "#cdeaa1";
const CORAL = "#ff9d6c";
const COLS = 12;
const ROWS = 3;
const boards = [
  {
    label: "Quiet the details",
    min: 0,
    max: 10,
    value: 7,
    dot: (x, y, v) => ({
      r: y ? 17 - (v / 10) * (6 + y * 3) : 17 + (v / 10) * 6,
      o: y ? 1 - (v / 10) * 0.55 : 1,
    }),
    say: (v) =>
      v < 3
        ? "Three rows of equal weight. Nothing leads."
        : v < 7
          ? "The first row starts to lead."
          : "The first row is the message. The rest supports it.",
  },
  {
    label: "Strength of the change",
    min: 0,
    max: 10,
    value: 6,
    focus: 19,
    dot: (x, y, v, focus) =>
      y * COLS + x === focus
        ? { r: 14 + v, fill: v ? CORAL : LIME }
        : { r: 14 },
    say: (v) =>
      v
        ? "One dot is different, so your eye starts there. Press another dot to move it."
        : "Every dot is the same, so your eye has nowhere to start.",
  },
  {
    label: "Dots before the pattern repeats",
    min: 1,
    max: 6,
    value: 3,
    beat: true,
    dot: (x, y, v) => ({ r: v === 1 ? 14 : 8 + ((x % v) / (v - 1)) * 13 }),
    say: (v) =>
      v === 1
        ? "The same size every time. Steady, but flat."
        : `The size repeats every ${v} dots, so you can guess the next one.`,
  },
  {
    label: "Space between groups",
    min: 0,
    max: 10,
    value: 6,
    dot: (x, y, v) => ({
      r: 14,
      cx:
        35 + v * -1.5 + x * (55 - v * 2.4) + Math.floor(x / 3) * (v * 9.8 + 0),
      fill: v && Math.floor(x / 3) % 2 ? "#a9d9c8" : LIME,
    }),
    say: (v) =>
      v < 3
        ? "Twelve columns in one crowd."
        : v < 6
          ? "Four groups begin to show."
          : "Four clear groups, made only with space.",
  },
];
// Shapes for the quiz, on a grid of small dots. Dots that are not needed wait at the bottom.
const SHAPES = {
  ask: [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  tick: ["......#", ".....#.", "....#..", "#..#...", ".##...."],
  full: [
    ".#..###.###",
    "##..#.#.#.#",
    ".#..#.#.#.#",
    ".#..#.#.#.#",
    "###.###.###",
  ],
};
function spell(name) {
  const rows = SHAPES[name];
  const gap = 22;
  const left = 337.5 - ((rows[0].length - 1) * gap) / 2;
  const top = 84 - ((rows.length - 1) * gap) / 2;
  const list = rows.flatMap((row, y) =>
    [...row].flatMap((c, x) =>
      c === "#"
        ? [{ cx: left + x * gap, cy: top + y * gap, r: 9.5, fill: LIME, o: 1 }]
        : [],
    ),
  );
  if (name === "ask") list.at(-1).fill = CORAL;
  const rest = COLS * ROWS - list.length;
  for (let k = 0; k < rest; k++)
    list.push({
      cx: 337.5 + (k - (rest - 1) / 2) * 16,
      cy: 180,
      r: 3,
      fill: LIME,
      o: 0.45,
    });
  return list;
}
const spots = (b) =>
  Array.from({ length: COLS * ROWS }, (_, n) => {
    const x = n % COLS;
    const y = Math.floor(n / COLS);
    const d = b.dot(x, y, b.value, b.focus);
    return {
      cx: d.cx ?? 35 + x * 55,
      cy: 40 + y * 56,
      r: d.r,
      fill: d.fill || LIME,
      o: d.o ?? 1,
    };
  });
const place = (el, d) => {
  el.setAttribute("cx", d.cx.toFixed(1));
  el.setAttribute("cy", d.cy.toFixed(1));
  el.setAttribute("r", d.r.toFixed(1));
  el.setAttribute("fill", d.fill);
  el.setAttribute("opacity", d.o.toFixed(2));
};
let last = null; // where the dots were on the page before this one
function setDots(list, travel) {
  const box = $("dots");
  if (!box.firstChild) {
    box.innerHTML = list.map(() => "<circle/>").join("");
    const from = last || list;
    [...box.children].forEach((el, n) => place(el, from[n]));
    if (travel && last) box.getBoundingClientRect(); // start from the old places
  }
  box.classList.toggle("travel", !!travel);
  [...box.children].forEach((el, n) => {
    el.style.transitionDelay = travel ? (n % COLS) * 14 + "ms" : "";
    place(el, list[n]);
  });
  last = list;
}
function drawBoard(i, travel) {
  const b = boards[i];
  setDots(spots(b), travel);
  if ("focus" in b)
    [...$("dots").children].forEach((el, n) => {
      const on = n === b.focus;
      el.dataset.dot = n;
      el.classList.add("move");
      el.setAttribute("tabindex", on ? 0 : -1);
      el.setAttribute("role", "button");
      el.setAttribute("aria-pressed", on);
      el.setAttribute(
        "aria-label",
        `Row ${Math.floor(n / COLS) + 1}, dot ${(n % COLS) + 1}`,
      );
    });
  $("dots").setAttribute("aria-label", b.say(b.value));
  $("said").textContent = b.say(b.value);
}
function wireBoard(i) {
  const b = boards[i];
  drawBoard(i, true);
  $("keep").onclick = () => savePicture(i);
  if ($("hear")) $("hear").onclick = () => hear(b);
  $("dial").oninput = (e) => {
    b.value = +e.target.value;
    drawBoard(i);
  };
  if (!("focus" in b)) return;
  const move = (n) => {
    b.focus = n;
    drawBoard(i);
    $("dots").querySelector(`[data-dot="${n}"]`).focus();
  };
  $("dots").onclick = (e) => {
    const dot = e.target.closest("[data-dot]");
    if (dot) move(+dot.dataset.dot);
  };
  $("dots").onkeydown = (e) => {
    const step = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: COLS,
      ArrowUp: -COLS,
    }[e.key];
    if (!step) return;
    e.preventDefault();
    const n = b.focus + step;
    if (count(n, COLS * ROWS)) move(n);
  };
}

/* ---------- hear the rhythm: a bigger dot is a lower, stronger beat ---------- */
let audio;
let beat;
function hear(b) {
  clearInterval(beat);
  try {
    audio ??= new AudioContext();
    audio.resume();
  } catch {}
  const dots = [...$("dots").children];
  let x = 0;
  const tick = () => {
    if (!dots[0].isConnected || x === COLS) return clearInterval(beat);
    const { r } = b.dot(x, 0, b.value);
    for (let y = 0; y < ROWS; y++)
      dots[y * COLS + x].animate?.(
        [{ fill: "#fff" }, { fill: CORAL, offset: 0.25 }, { fill: LIME }],
        { duration: 420 },
      );
    if (audio) {
      const t = audio.currentTime;
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(620 - r * 20, t);
      o.frequency.exponentialRampToValueAtTime(320 - r * 10, t + 0.12);
      g.gain.setValueAtTime((r / 21) ** 2 * 0.4 + 0.02, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.22);
    }
    x++;
  };
  tick();
  beat = setInterval(tick, 230);
}

/* ---------- something to keep: the board as a picture for a slide ---------- */
async function savePicture(i) {
  const b = boards[i];
  const c = document.createElement("canvas");
  c.width = 1600;
  c.height = 900;
  const x = c.getContext("2d");
  x.fillStyle = "#12372d";
  x.fillRect(0, 0, 1600, 900);
  x.fillStyle = "#f2f8ee";
  x.font = '500 92px "Source Serif", Georgia, serif';
  x.fillText(state.resources[i].title, 96, 180, 1400);
  const k = 1408 / 675;
  for (const d of spots(b)) {
    x.globalAlpha = d.o;
    x.fillStyle = d.fill;
    x.beginPath();
    x.arc(96 + d.cx * k, 256 + d.cy * k, d.r * k, 0, 7);
    x.fill();
  }
  x.globalAlpha = 1;
  x.fillStyle = "#b4cfc3";
  x.font = '500 34px "Instrument Sans", sans-serif';
  x.fillText(b.say(b.value).split(" Press ")[0], 96, 780, 1408);
  const file = await new Promise((ok) => c.toBlob(ok, "image/png"));
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = `educore-${state.resources[i].title.toLowerCase().replaceAll(" ", "-")}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast("Picture saved, ready for a slide");
}

/* ---------- drawing the page ---------- */
const dot = (done, now) =>
  `<i class="dot ${done ? "done" : ""} ${now ? "now" : ""}"></i>`;

function render() {
  const p = learner();
  const n = p.done.length;
  document.querySelectorAll("[data-view]").forEach((b) => {
    const on = teaching
      ? b.dataset.view === "teacher"
      : b.dataset.view === String(who);
    b.setAttribute("aria-pressed", on);
  });
  document.body.classList.toggle("teaching", teaching);
  $("percent").textContent = score(p) + "%";
  $("counts").textContent =
    `Learner ${LETTERS[who]} finished ${n} of ${total()} lessons`;
  $("track").innerHTML = state.resources
    .map((_, i) => `<i class="${p.done.includes(i) ? "done" : ""}"></i>`)
    .join("");
  $("outline").innerHTML = CHAPTERS.map(
    (name, k) =>
      `<h2>${name}</h2><ul>${state.resources
        .map((r, i) => {
          if (r.chapter !== k) return "";
          const now = !teaching && i === p.current;
          const done = p.done.includes(i);
          return `<li><button data-id="${i}" ${now ? 'aria-current="page"' : ""}>${dot(done, now)}<span>${esc(r.title)}</span>${done ? '<span class="sr">, finished</span>' : ""}</button></li>`;
        })
        .join("")}</ul>`,
  ).join("");
  if (teaching) return instructor();
  lesson(p, p.current);
}

const paragraphs = (body) =>
  body
    .split(/\n{2,}/)
    .map((t) => `<p>${esc(t)}</p>`)
    .join("");

function lesson(p, i) {
  const r = state.resources[i];
  const done = p.done.includes(i);
  const last = i === total() - 1;
  const board = !r.quiz && boards[i] && i < 4 ? boards[i] : null;
  $("reader").innerHTML =
    `<p class="where">${CHAPTERS[r.chapter]}, ${r.quiz ? "quiz" : "lesson"} ${i + 1} of ${total()}</p>
    <h2 class="title">${esc(r.title)}</h2>` +
    (board
      ? `<figure class="board"><svg id="dots" viewBox="0 0 675 192" role="${"focus" in board ? "group" : "img"}"></svg>
        <figcaption><label for="dial">${board.label}</label><input id="dial" type="range" min="${board.min}" max="${board.max}" value="${board.value}"><p id="said" role="status"></p><div class="does">${board.beat ? '<button id="hear">Hear the rhythm</button>' : ""}<button id="keep">Save as a picture</button></div></figcaption></figure>`
      : r.quiz
        ? `<figure class="board plain"><svg id="dots" viewBox="0 0 675 192" aria-hidden="true"></svg></figure>`
        : "") +
    `<div class="text">${paragraphs(r.body)}</div><div id="activity"></div>
    <div class="steps"><button id="prev" ${i ? "" : "disabled"}>Previous</button><span>${
      r.quiz
        ? ""
        : `<button id="done" class="${done ? "" : "primary"}">${done ? "Mark as not finished" : "Mark complete"}</button>`
    }${last ? "" : `<button id="next" class="${done ? "primary" : ""}">Next lesson</button>`}</span></div>`;
  if (board) wireBoard(i);
  $("prev").onclick = () => go(i - 1);
  if ($("next")) $("next").onclick = () => go(i + 1);
  if ($("done"))
    $("done").onclick = () => {
      if (done) p.done = p.done.filter((x) => x !== i);
      else p.done.push(i);
      persist();
      render();
      if (!done && score(p) === 100) toast("Every lesson is finished");
      (done ? $("done") : $("next") || $("done")).focus();
    };
  if (r.quiz) quiz(p, i);
}

function quiz(p, i) {
  const n = p.answers.length;
  const q = QUIZ[n];
  setDots(spell(score(p) === 100 ? "full" : q ? "ask" : "tick"), true);
  if (!q) {
    $("activity").innerHTML =
      `<div class="result"><b>2 / 2 correct</b><p>It took ${p.attempts} ${p.attempts === 1 ? "try" : "tries"}. The result is in the progress report.</p></div>`;
    return;
  }
  $("activity").innerHTML =
    `<fieldset id="quiz"><legend><small>Question ${n + 1} of ${QUIZ.length}</small>${q.ask}</legend>${q.options
      .map(
        (text, j) =>
          `<button data-ans="${j}" class="${wrong === j ? "wrong" : ""}">${text}${wrong === j ? "<em>Not this one</em>" : ""}</button>`,
      )
      .join("")}<p id="hint" role="status"></p></fieldset>`;
  $("quiz").onclick = (e) => {
    const b = e.target.closest("[data-ans]");
    if (!b) return;
    const answer = +b.dataset.ans;
    p.attempts++;
    if (answer !== q.right) {
      wrong = answer;
      persist();
      quiz(p, i);
      $("hint").textContent = q.hint;
      document.querySelector(`[data-ans="${answer}"]`).focus();
      return;
    }
    wrong = null;
    p.answers.push(answer);
    if (p.answers.length === QUIZ.length && !p.done.includes(i)) p.done.push(i);
    persist();
    render();
    toast(
      p.answers.length < QUIZ.length
        ? "Correct. One question left."
        : score(p) === 100
          ? "Correct. Every lesson is finished."
          : "Correct. The quiz is finished.",
    );
    (document.querySelector("[data-ans]") || $("reader")).focus();
  };
}

function instructor() {
  $("reader").innerHTML = `<p class="where">Instructor</p>
    <h2 class="title">Class progress</h2>
    <div class="scroll"><table class="class"><thead><tr><th scope="col">Learner</th>${state.resources
      .map(
        (r, i) =>
          `<th scope="col" title="${esc(r.title)}"><span class="sr">${esc(r.title)}</span><span aria-hidden="true">${i + 1}</span></th>`,
      )
      .join(
        "",
      )}<th scope="col">Quiz</th><th scope="col">Done</th></tr></thead><tbody>${state.people
      .map(
        (p, j) =>
          `<tr><th scope="row">Learner ${LETTERS[j]}</th>${state.resources
            .map(
              (_, i) =>
                `<td>${dot(p.done.includes(i))}<span class="sr">${p.done.includes(i) ? "Finished" : "Not finished"}</span></td>`,
            )
            .join(
              "",
            )}<td>${p.answers.length}/${QUIZ.length}<small>${p.attempts} ${p.attempts === 1 ? "try" : "tries"}</small></td><td><b data-score="${j}">${score(p)}%</b></td></tr>`,
      )
      .join("")}</tbody></table></div>
    <form id="add"><h3>Add a practice reading</h3>
      <p>It goes to the Practice chapter for both learners. Finished lessons stay finished, and each percentage is counted again.</p>
      <label>Title<input id="title" maxlength="70" required></label>
      <label>Reading<textarea id="body" required maxlength="3200" rows="5"></textarea></label>
      <p id="problem" role="alert"></p>
      <button type="submit" class="primary">Publish in this demo</button></form>`;
  $("add").onsubmit = (e) => {
    e.preventDefault();
    const title = $("title").value.trim();
    const body = $("body").value.trim();
    if (!title || !body) {
      $("problem").textContent = "Write a title and a reading first.";
      (title ? $("body") : $("title")).focus();
      return;
    }
    const before = JSON.stringify(state);
    state.resources.push({ chapter: 2, title, body });
    persist();
    render();
    toast("Reading added for both learners", () => {
      state = JSON.parse(before);
      persist();
      render();
    });
    $("reader").focus();
  };
}

/* ---------- actions ---------- */
function closeMenu() {
  document.body.classList.remove("open");
  $("menu").setAttribute("aria-expanded", "false");
}
function go(i) {
  if (!count(i, total())) return;
  teaching = false;
  wrong = null;
  learner().current = i;
  persist();
  closeMenu();
  render();
  scrollTo(0, 0);
  $("reader").focus({ preventScroll: true });
}
$("menu").onclick = () => {
  const open = document.body.classList.toggle("open");
  $("menu").setAttribute("aria-expanded", open);
};
$("outline").onclick = (e) => {
  const b = e.target.closest("[data-id]");
  if (b) go(+b.dataset.id);
};
document.querySelector(".views").onclick = (e) => {
  const view = e.target.closest("[data-view]")?.dataset.view;
  if (!view) return;
  teaching = view === "teacher";
  if (!teaching) who = +view;
  wrong = null;
  render();
};
$("report").onclick = () => {
  const report = state.people.map((p, i) => ({
    learner: LETTERS[i],
    percent: score(p),
    correct: p.answers.length,
    attempts: p.attempts,
    resources: state.resources.map((r, j) => ({
      title: r.title,
      complete: p.done.includes(j),
    })),
  }));
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "learning.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast("Report for both learners downloaded");
};
$("reset").onclick = () => {
  const before = JSON.stringify(state);
  state = seed();
  teaching = false;
  who = 0;
  wrong = null;
  persist();
  closeMenu();
  render();
  toast("The example course is back", () => {
    state = JSON.parse(before);
    persist();
    render();
  });
};

render();
if (notice) toast(notice);
