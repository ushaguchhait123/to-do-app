const STORAGE_KEY = "usha-todo-tasks";

const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const count = document.getElementById("todo-count");
const filters = document.getElementById("todo-filters");
const clearButton = document.getElementById("todo-clear");

let tasks = load();
let currentFilter = "all";

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!Array.isArray(saved)) {
      return [];
    }

    return saved.filter((task) => task && typeof task.text === "string");
  } catch (error) {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTaskItem(task) {
  const item = document.createElement("li");
  item.className = "usha-todo-item";
  item.dataset.id = task.id;

  if (task.done) {
    item.classList.add("usha-todo-done");
  }

  const label = document.createElement("label");
  label.className = "usha-todo-label";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "usha-todo-check";
  checkbox.checked = task.done;

  const text = document.createElement("span");
  text.className = "usha-todo-text";
  text.textContent = task.text;

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "usha-todo-delete";
  deleteButton.textContent = "Delete";

  label.append(checkbox, text);
  item.append(label, deleteButton);

  return item;
}

function render() {
  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  list.replaceChildren(...visibleTasks.map(createTaskItem));

  const left = tasks.filter((task) => !task.done).length;
  count.textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;
}

function update() {
  save();
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (text === "") return;

  tasks.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  update();
});

list.addEventListener("click", (event) => {
  const item = event.target.closest(".usha-todo-item");
  if (!item) return;

  const id = Number(item.dataset.id);

  if (event.target.matches(".usha-todo-check")) {
    const task = tasks.find((task) => task.id === id);
    task.done = event.target.checked;
    update();
  }

  if (event.target.matches(".usha-todo-delete")) {
    tasks = tasks.filter((task) => task.id !== id);
    update();
  }
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest(".usha-todo-filter");
  if (!button) return;

  currentFilter = button.dataset.filter;

  filters.querySelectorAll(".usha-todo-filter").forEach((other) => {
    other.classList.toggle("usha-todo-active", other === button);
  });

  render();
});

clearButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  update();
});

render();