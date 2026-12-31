const STORAGE_KEY = "hello-2027-corkboard-v1";

const defaultState = {
  screen: "home",
  word: "Gentle",
  goals: [
    { id: "goal-1", text: "Make room for slow mornings", category: "Wellbeing", done: false },
    { id: "goal-2", text: "Learn something just for fun", category: "Growth", done: false },
    { id: "goal-3", text: "Call the people I love", category: "Connection", done: false },
  ],
  message: "May this year meet you softly. Here's to small joys, brave beginnings, and finding your way home to yourself.",
  reflection: {
    moment: "",
    learned: "",
    hard: "",
    thankful: "",
  },
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved || typeof saved !== "object") return structuredClone(defaultState);

    return {
      ...structuredClone(defaultState),
      ...saved,
      screen: ["home", "goals", "memories"].includes(saved.screen) ? saved.screen : "home",
      word: typeof saved.word === "string" ? saved.word : defaultState.word,
      message: typeof saved.message === "string" ? saved.message : defaultState.message,
      goals: Array.isArray(saved.goals)
        ? saved.goals
            .filter((goal) => goal && typeof goal === "object")
            .map((goal, index) => ({
              id: typeof goal.id === "string" ? goal.id : `restored-${index}`,
              text: typeof goal.text === "string" ? goal.text : "",
              category: typeof goal.category === "string" ? goal.category : "",
              done: goal.done === true,
            }))
        : structuredClone(defaultState.goals),
      reflection: {
        ...defaultState.reflection,
        ...(saved.reflection && typeof saved.reflection === "object" ? saved.reflection : {}),
      },
    };
  } catch (error) {
    console.error("Could not load the corkboard from local storage.", error);
    return structuredClone(defaultState);
  }
}

let state = loadState();
const screenElement = document.querySelector("#screen");
const toastElement = document.querySelector("#toast");
let toastTimeout;

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Could not save the corkboard to local storage.", error);
    showToast("Your changes could not be saved.");
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showToast(message) {
  toastElement.textContent = message;
  toastElement.classList.add("is-visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastElement.classList.remove("is-visible"), 2400);
}

function completedCount() {
  return state.goals.filter((goal) => goal.done).length;
}

function progressMarkup() {
  const complete = completedCount();
  const total = state.goals.length;
  const percentage = total ? Math.round((complete / total) * 100) : 0;
  return `
    <div class="progress-row">
      <span>${complete} of ${total} ${total === 1 ? "goal" : "goals"} done</span>
      <span class="progress-spark" aria-hidden="true">${complete === total && total ? "✦" : "✳"}</span>
    </div>
    <div class="progress-track" role="progressbar" aria-label="Goals completed" aria-valuenow="${complete}" aria-valuemin="0" aria-valuemax="${total}">
      <span style="width: ${percentage}%"></span>
    </div>`;
}

const photoArt = [
  `<svg viewBox="0 0 88 72" aria-hidden="true"><rect width="88" height="72" rx="2" fill="#dae2dc"/><circle cx="66" cy="16" r="9" fill="#f7e6b4"/><path d="M0 50 20 30l15 15 18-25 35 36v16H0Z" fill="#a8b9ae"/><path d="m21 32 14 14-8 8H7Zm32-9 19 24-10 9-18-18Z" fill="#f4f0df"/><path d="M0 62q19-9 38 0t50-1v11H0Z" fill="#bac9bb"/></svg>`,
  `<svg viewBox="0 0 88 72" aria-hidden="true"><rect width="88" height="72" rx="2" fill="#e9d9c8"/><path d="M0 55h88v17H0z" fill="#b7835b"/><path d="M15 30q1-17 15-17t15 17v25H15Z" fill="#f5ebd9"/><path d="M22 29q0-10 8-10t8 10" fill="none" stroke="#a9714d" stroke-width="2"/><path d="M55 18h17v37H55z" fill="#9aaf9a"/><path d="M61 10v9m7-9v9" stroke="#6f866f" stroke-width="2"/><path d="M0 58q20-6 42 1t46-2" fill="none" stroke="#8f6047" stroke-width="2"/></svg>`,
  `<svg viewBox="0 0 88 72" aria-hidden="true"><rect width="88" height="72" rx="2" fill="#e6d4ce"/><path d="M0 56q18-9 40 0t48-1v17H0Z" fill="#d6aeb1"/><path d="M44 12 48 29l14-10-7 15 18 2-17 7 11 13-17-5-5 17-5-17-17 5 11-13-17-7 18-2-7-15 14 10Z" fill="#e6ba71"/><circle cx="44" cy="38" r="7" fill="#f8e7a9"/><path d="M13 20h9m-4-4v8M68 53h7m-3-3v7" stroke="#fff4df" stroke-width="2" stroke-linecap="round"/></svg>`,
];

function renderHome() {
  const firstGoals = state.goals.slice(0, 3);
  const goalsMarkup = firstGoals.length
    ? firstGoals
        .map(
          (goal) => `
            <label class="home-goal ${goal.done ? "is-done" : ""}">
              <input type="checkbox" data-action="toggle-goal" data-id="${escapeHtml(goal.id)}" ${goal.done ? "checked" : ""} />
              <span class="checkmark" aria-hidden="true"></span>
              <span class="home-goal-text">${escapeHtml(goal.text || "A little intention")}</span>
            </label>`,
        )
        .join("")
    : `<p class="empty-goals">Your next little intention starts here.</p>`;

  screenElement.innerHTML = `
    <section class="home-screen">
      <div class="title-banner torn-paper">
        <span class="banner-spark" aria-hidden="true">✷</span>
        <h1>Hello, 2027</h1>
        <span class="banner-spark" aria-hidden="true">✷</span>
      </div>
      <div class="photo-row" aria-label="A few things to welcome">
        ${["Winter light", "Quiet mornings", "Spark"]
          .map(
            (caption, index) => `
              <figure class="polaroid polaroid-${index + 1}">
                <span class="wood-peg" aria-hidden="true"></span>
                <div class="photo-art">${photoArt[index]}</div>
                <figcaption>${caption}</figcaption>
              </figure>`,
          )
          .join("")}
      </div>
      <section class="intention-note torn-paper">
        <span class="pushpin pin-brass" aria-hidden="true"></span>
        <p class="word-line">Word of the Year: <strong>${escapeHtml(state.word || "…")}</strong></p>
        <div class="home-goals">${goalsMarkup}</div>
        ${progressMarkup()}
      </section>
      <section class="message-card">
        <span class="washi washi-pink" aria-hidden="true"></span>
        <label class="sr-only" for="new-year-message">New Year message</label>
        <textarea id="new-year-message" class="message-input handwritten" maxlength="220" aria-label="New Year message">${escapeHtml(state.message)}</textarea>
        <span class="message-flourish" aria-hidden="true">with love, for the year ahead ♡</span>
      </section>
      <nav class="button-row home-actions" aria-label="Corkboard navigation">
        <button class="button button-sage" data-action="go-goals">Edit goals</button>
        <button class="button button-pink" data-action="go-memories">Look back</button>
      </nav>
    </section>`;
}

function renderGoals() {
  const rows = state.goals.length
    ? state.goals
        .map(
          (goal) => `
            <div class="goal-row ${goal.done ? "is-done" : ""}" data-goal-row="${escapeHtml(goal.id)}">
              <label class="goal-check-label" aria-label="Mark goal complete">
                <input type="checkbox" data-action="toggle-goal" data-id="${escapeHtml(goal.id)}" ${goal.done ? "checked" : ""} />
                <span class="checkmark" aria-hidden="true"></span>
              </label>
              <div class="goal-fields">
                <input class="goal-text-input" type="text" maxlength="90" placeholder="Write a small, meaningful goal…" value="${escapeHtml(goal.text)}" data-field="goal-text" data-id="${escapeHtml(goal.id)}" aria-label="Goal" />
                <input class="goal-category-input" type="text" maxlength="28" placeholder="category (optional)" value="${escapeHtml(goal.category)}" data-field="goal-category" data-id="${escapeHtml(goal.id)}" aria-label="Optional category" />
              </div>
              <button class="icon-button delete-goal" type="button" data-action="delete-goal" data-id="${escapeHtml(goal.id)}" aria-label="Delete goal">×</button>
            </div>`,
        )
        .join("")
    : `<p class="empty-list">A fresh page. Add a goal when you're ready.</p>`;

  screenElement.innerHTML = `
    <section class="editor-screen">
      <div class="screen-title-row">
        <span class="tiny-flower" aria-hidden="true">✿</span>
        <h1>My 2027 Goals</h1>
        <span class="tiny-flower" aria-hidden="true">✿</span>
      </div>
      <label class="word-editor">
        <span>Word of the year</span>
        <input type="text" maxlength="30" value="${escapeHtml(state.word)}" data-field="word" aria-label="Word of the year" />
      </label>
      <section class="notebook-card">
        <span class="notebook-tape washi washi-sage" aria-hidden="true"></span>
        <div class="goal-list">${rows}</div>
        <button class="add-goal" type="button" data-action="add-goal"><span>＋</span> Add another intention</button>
      </section>
      <section class="editor-progress">${progressMarkup()}</section>
      <nav class="button-row editor-actions" aria-label="Goal editor navigation">
        <button class="button button-sage" data-action="save-goals">Save list</button>
        <button class="button button-cream" data-action="go-home">Back</button>
      </nav>
    </section>`;
}

function renderMemories() {
  const fields = [
    ["learned", "Something I learned", "A new truth, a small discovery…", "paper-pink"],
    ["hard", "What was hard & what helped", "Give both parts a little space…", "paper-sage"],
    ["thankful", "Who I'm thankful for", "The names that make your heart warm…", "paper-cream"],
  ];
  screenElement.innerHTML = `
    <section class="memories-screen">
      <div class="screen-title-row memory-title">
        <span class="tiny-flower" aria-hidden="true">✧</span>
        <h1>Looking Back on 2026</h1>
        <span class="tiny-flower" aria-hidden="true">✧</span>
      </div>
      <section class="memory-polaroid">
        <span class="pushpin pin-rose" aria-hidden="true"></span>
        <div class="memory-scene" aria-hidden="true">
          <svg viewBox="0 0 240 82"><rect width="240" height="82" rx="3" fill="#dbe1d7"/><circle cx="183" cy="23" r="12" fill="#e9c88b"/><path d="M0 60 52 19l42 40 42-34 66 57H0Z" fill="#a9b9a9"/><path d="m52 19 42 40-27 12-31-31Zm84 6 66 57h-56l-40-40Z" fill="#f1eee0"/><path d="M0 70q50-18 104 0t136 0v12H0Z" fill="#c5d0be"/></svg>
        </div>
        <label class="sr-only" for="moment-caption">A moment to keep</label>
        <input id="moment-caption" class="caption-input handwritten" maxlength="90" placeholder="A moment to keep…" value="${escapeHtml(state.reflection.moment)}" data-reflection="moment" />
      </section>
      <div class="reflection-stack">
        ${fields
          .map(
            ([key, label, placeholder, color]) => `
              <label class="reflection-note ${color}">
                <span class="note-tape" aria-hidden="true"></span>
                <span class="reflection-label">${label}</span>
                <textarea maxlength="240" placeholder="${placeholder}" data-reflection="${key}" aria-label="${label}">${escapeHtml(state.reflection[key] || "")}</textarea>
              </label>`,
          )
          .join("")}
      </div>
      <nav class="button-row memory-actions" aria-label="Memory navigation">
        <button class="button button-pink" data-action="all-memories">All memories</button>
        <button class="button button-cream" data-action="go-home">Home</button>
      </nav>
    </section>`;
}

function renderArchive() {
  const memoryPairs = [
    ["A moment to keep", state.reflection.moment],
    ["Something I learned", state.reflection.learned],
    ["What was hard & what helped", state.reflection.hard],
    ["Who I'm thankful for", state.reflection.thankful],
  ];
  const entries = memoryPairs
    .map(
      ([label, value]) => `
        <article class="archive-entry">
          <h3>${escapeHtml(label)}</h3>
          <p>${escapeHtml(value || "This page is still waiting for a few words.")}</p>
        </article>`,
    )
    .join("");
  const overlay = document.createElement("div");
  overlay.className = "modal-backdrop";
  overlay.innerHTML = `
    <section class="archive-modal torn-paper" role="dialog" aria-modal="true" aria-labelledby="archive-title">
      <button class="icon-button modal-close" type="button" data-action="close-archive" aria-label="Close memories">×</button>
      <span class="pushpin pin-brass" aria-hidden="true"></span>
      <p class="eyebrow">A little collection</p>
      <h2 id="archive-title">Keepsakes from 2026</h2>
      <div class="archive-entries">${entries}</div>
    </section>`;
  document.querySelector(".widget").append(overlay);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay || event.target.closest('[data-action="close-archive"]')) overlay.remove();
  });
  overlay.querySelector(".modal-close").focus();
}

function render() {
  document.querySelector(".screen").dataset.screen = state.screen;
  if (state.screen === "goals") renderGoals();
  else if (state.screen === "memories") renderMemories();
  else renderHome();
}

function setScreen(screen) {
  state.screen = screen;
  persist();
  render();
}

function newGoalId() {
  return globalThis.crypto?.randomUUID?.() || `goal-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

screenElement.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;

  if (action === "go-goals") setScreen("goals");
  else if (action === "go-memories") setScreen("memories");
  else if (action === "go-home") setScreen("home");
  else if (action === "save-goals") {
    persist();
    setScreen("home");
    showToast("Your intentions are tucked away safely.");
  } else if (action === "add-goal") {
    state.goals.push({ id: newGoalId(), text: "", category: "", done: false });
    persist();
    render();
    screenElement.querySelector(".goal-row:last-child .goal-text-input")?.focus();
  } else if (action === "delete-goal") {
    state.goals = state.goals.filter((goal) => goal.id !== id);
    persist();
    render();
  } else if (action === "all-memories") renderArchive();
});

screenElement.addEventListener("change", (event) => {
  const { action, id, field } = event.target.dataset;
  if (action === "toggle-goal") {
    const goal = state.goals.find((item) => item.id === id);
    if (!goal) return;
    goal.done = event.target.checked;
    persist();
    render();
  } else if (field === "word") {
    state.word = event.target.value;
    persist();
  }
});

screenElement.addEventListener("input", (event) => {
  const { field, id, reflection } = event.target.dataset;
  if (field === "word") state.word = event.target.value;
  else if (field === "goal-text" || field === "goal-category") {
    const goal = state.goals.find((item) => item.id === id);
    if (!goal) return;
    goal[field === "goal-text" ? "text" : "category"] = event.target.value;
  } else if (reflection) state.reflection[reflection] = event.target.value;
  else if (event.target.id === "new-year-message") state.message = event.target.value;
  else return;
  persist();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") document.querySelector(".modal-backdrop")?.remove();
});

render();
