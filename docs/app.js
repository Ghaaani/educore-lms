const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
let timer;
function toast(message) {
  $("toast").textContent = message;
  $("toast").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => ($("toast").hidden = true), 2800);
}
function download(name, body, mime = "application/json") {
  const a = document.createElement("a"),
    url = URL.createObjectURL(new Blob([body], { type: mime }));
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

const chapters = ["Hierarchy", "Composition", "Practice"];
const key = "educore.course.1";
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
const quiz = [
  [
    "How would you highlight one deadline?",
    [
      "Make every label equally bold",
      "Increase the size of the deadline",
      "Add a new color to every word",
    ],
    1,
    "Use a single change to create a clear focal point.",
  ],
  [
    "What suggests a caption belongs to an image?",
    [
      "Placing them close together",
      "A large gap between them",
      "Unrelated fonts",
    ],
    0,
    "Spacing helps viewers identify a group.",
  ],
];
let state = seed(),
  instructor = false;
try {
  state = JSON.parse(localStorage.getItem(key)) || state;
} catch {
  $("storage").textContent = "Session only";
}
const learner = () => state.people[$("who").selectedIndex];
const num = () => state.resources.length;
const score = (p) => Math.round((p.done.length / num()) * 100);
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    $("storage").textContent = "Session only";
  }
}
function art(i) {
  let shapes = "";
  for (let x = 0; x < 12; x++)
    for (let y = 0; y < 3; y++) {
      const focus = x === 7 && y === 1;
      const r = [20 - y * 5, focus ? 23 : 14, 9 + (x % 3) * 5, 12][i];
      shapes +=
        '<circle cx="' +
        (i === 3 ? 36 + x * 49 + Math.floor(x / 3) * 24 : 38 + x * 54) +
        '" cy="' +
        (37 + y * 50) +
        '" r="' +
        r +
        '" fill="' +
        (focus && i === 1
          ? "#ffb385"
          : i === 3 && x % 6 > 2
            ? "#b1b4fb"
            : "#d1eca8") +
        '"/>';
    }
  return (
    '<svg role="img" aria-label="' +
    [
      "Rows of decreasing size",
      "A coral circle stands out in a green grid",
      "A repeating sequence of three sizes",
      "Four clusters separated by gaps",
    ][i] +
    '" id="illustration" viewBox="0 0 670 174">' +
    shapes +
    "</svg>"
  );
}
function render() {
  const p = learner(),
    i = p.current,
    r = state.resources[i],
    done = p.done.includes(i);
  $("percent").textContent = score(p) + "%";
  $("bar").value = score(p) / 100;
  $("counts").textContent =
    p.done.length + " of " + num() + " resources completed";
  $("mode").textContent = instructor ? "Learner view" : "Instructor view";
  $("outline").innerHTML = chapters
    .map(
      (c, k) =>
        "<h3>0" +
        (k + 1) +
        " · " +
        c +
        "</h3>" +
        state.resources
          .map((a, j) =>
            a.chapter !== k
              ? ""
              : '<button data-id="' +
                j +
                '" class="choice ' +
                (j === i ? "selected" : "") +
                '" aria-pressed="' +
                (i === j) +
                '"><span class="icon">' +
                (p.done.includes(j) ? "✓" : j + 1) +
                '</span><span class="grow">' +
                esc(a.title) +
                "</span></button>",
          )
          .join(""),
    )
    .join("");
  const reader = $("reader");
  if (instructor) {
    reader.innerHTML =
      '<div class="eyebrow">Instructor · Module editor</div><h2>Learning activity</h2>' +
      state.people
        .map(
          (a, j) =>
            '<div class="item row"><b>Learner ' +
            "AB"[j] +
            "</b><span>" +
            a.answers.length +
            "/2 correct · " +
            a.attempts +
            " attempts</span><b>" +
            score(a) +
            "%</b></div>",
        )
        .join("") +
      '<form id="add" class="mt"><h3>Add a practice reading</h3><p>Publishing adds a resource to the Practice chapter for both learners. Existing completions are preserved.</p><label>Title<input id="title" maxlength="70" required></label><label>Reading<textarea id="body" required maxlength="3200" rows="5"></textarea></label><button class="primary">Publish locally</button></form>';
    $("add").onsubmit = (e) => {
      e.preventDefault();
      const title = $("title").value.trim(),
        body = $("body").value.trim();
      if (!title || !body) return toast("Please complete both fields");
      p.current = state.resources.push({ chapter: 2, title, body }) - 1;
      instructor = false;
      persist();
      render();
      toast("Reading added for both learners");
    };
    return;
  }
  reader.innerHTML =
    '<div class="row mb"><span class="eyebrow">' +
    chapters[r.chapter] +
    " / " +
    (r.quiz ? "Assessment" : "Reading") +
    '</span><span class="badge">' +
    (done ? "✓ Complete" : "In progress") +
    "</span></div><h2>" +
    esc(r.title) +
    "</h2>" +
    (i < 4 ? art(i) : "") +
    "<p>" +
    esc(r.body) +
    '</p><div id="activity"></div><div class="row"><button id="prev" ' +
    (!i ? "disabled" : "") +
    '>← Previous</button><div class="actions">' +
    (r.quiz
      ? ""
      : '<button id="done" class="' +
        (done ? "" : "primary") +
        '">' +
        (done ? "Mark incomplete" : "Mark complete") +
        "</button>") +
    (i < num() - 1 ? '<button id="next">Next →</button>' : "") +
    "</div></div>";
  $("prev").onclick = () => go(i - 1);
  if ($("next")) $("next").onclick = () => go(i + 1);
  if (!r.quiz) {
    $("done").onclick = () => {
      if (done) p.done = p.done.filter((x) => x !== i);
      else p.done.push(i);
      persist();
      render();
    };
    return;
  }
  const q = quiz[p.answers.length];
  if (!q) {
    $("activity").innerHTML =
      '<div class="card"><h3 class="good">2 / 2 correct</h3><p>Completed in ' +
      p.attempts +
      " attempts. Your result is included in the report.</p></div>";
    return;
  }
  $("activity").innerHTML =
    '<div id="quiz"><div class="eyebrow">Question ' +
    (p.answers.length + 1) +
    " of 2</div><h3>" +
    q[0] +
    "</h3>" +
    q[1]
      .map(
        (a, j) =>
          '<button class="choice answer" data-ans="' +
          j +
          '">' +
          a +
          "</button>",
      )
      .join("") +
    '<div role="status" class="warn mt" id="hint"></div></div>';
  $("quiz").onclick = (e) => {
    const a = e.target.closest("[data-ans]");
    if (!a) return;
    p.attempts++;
    if (+a.dataset.ans !== q[2]) {
      $("hint").textContent = q[3];
      persist();
      return;
    }
    p.answers.push(+a.dataset.ans);
    if (p.answers.length === quiz.length) p.done.push(i);
    persist();
    render();
    toast("Correct");
  };
}
function go(i) {
  learner().current = i;
  persist();
  render();
  if (matchMedia("(max-width:790px)").matches) $("reader").scrollIntoView();
}
$("mode").onclick = () => {
  instructor = !instructor;
  render();
};
$("outline").onclick = (e) => {
  const a = e.target.closest("[data-id]");
  if (a) {
    instructor = false;
    go(+a.dataset.id);
  }
};
$("who").onchange = render;
$("report").onclick = () =>
  download(
    "learning.json",
    JSON.stringify(
      state.people.map((p, i) => ({
        learner: "AB"[i],
        percent: score(p),
        correct: p.answers.length,
        attempts: p.attempts,
        resources: state.resources.map((r, j) => ({
          title: r.title,
          complete: p.done.includes(j),
        })),
      })),
      null,
      2,
    ),
  );
$("reset").onclick = () => {
  if (
    confirm("Replace local readings and progress with the original examples?")
  ) {
    state = seed();
    instructor = false;
    $("who").selectedIndex = 0;
    persist();
    render();
  }
};
render();
