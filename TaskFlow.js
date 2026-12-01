// 1. GET HTML ELEMENTS

const taskList = document.getElementById("taskList");
const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");

const addTaskBtn = document.getElementById("addTaskBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelBtn");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");

const searchInput = document.getElementById("searchInput");
const formError = document.getElementById("formError");
const modalTitle = document.getElementById("modalTitle");
const saveTaskBtn = document.getElementById("saveTaskBtn");


// 2. APPLICATION VARIABLES

let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];

let currentFilter = "all";
let editingTaskId = null;


// 3. DISPLAY CURRENT DATE

document.getElementById("currentDate").textContent =
new Date().toLocaleDateString("en-US", {
weekday: "long",
year: "numeric",
month: "long",
day: "numeric"
});


// 4. SAVE TASKS TO LOCAL STORAGE

function saveTasks() {
localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}


// 5. UPDATE TASK STATISTICS

function updateStatistics() {

const total = tasks.length;

const completed = tasks.filter(task => task.completed).length;

const pending = total - completed;

document.getElementById("totalTasks").textContent = total;

document.getElementById("pendingTasks").textContent = pending;

document.getElementById("completedTasks").textContent = completed;

document.getElementById("allNavCount").textContent = total;

document.getElementById("pendingNavCount").textContent = pending;

document.getElementById("completedNavCount").textContent = completed;
}


// 6. DISPLAY TASKS

function displayTasks() {

const searchTerm = searchInput.value.toLowerCase().trim();

let filteredTasks = tasks.filter(task => {

const matchesSearch =
task.title.toLowerCase().includes(searchTerm) ||
task.description.toLowerCase().includes(searchTerm);

const matchesFilter =
currentFilter === "all" ||
(currentFilter === "pending" && !task.completed) ||
(currentFilter === "completed" && task.completed);

return matchesSearch && matchesFilter;
});

taskList.innerHTML = "";

if (filteredTasks.length === 0) {

const emptyMessage = searchTerm
? "No tasks match your search."
: "Add a task to get your day organised.";

taskList.innerHTML = `
<div class="empty-state">
<div class="empty-icon">✓</div>
<h3>No tasks found</h3>
<p>${emptyMessage}</p>
</div>
`;

updateStatistics();
return;
}

filteredTasks.forEach(task => {

const taskCard = document.createElement("div");

taskCard.className = `task-card ${task.completed ? "completed" : ""}`;

const dueDate = task.dueDate
? new Date(task.dueDate + "T00:00:00").toLocaleDateString()
: "No due date";

taskCard.innerHTML = `
<input
type="checkbox"
class="task-checkbox"
data-action="toggle"
data-id="${task.id}"
${task.completed ? "checked" : ""}
aria-label="Mark ${escapeHTML(task.title)} as completed"
>

<div class="task-info">
<h3>${escapeHTML(task.title)}</h3>

<p>${escapeHTML(task.description || "No description provided.")}</p>

<div class="task-meta">
<span class="priority ${task.priority}">
${escapeHTML(task.priority)}
</span>

<span class="due-date">Due: ${dueDate}</span>
</div>
</div>

<div class="task-actions">
<button type="button" data-action="edit"
data-id="${task.id}">Edit</button>

<button type="button" data-action="delete"
data-id="${task.id}">Delete</button>
</div>
`;

taskList.appendChild(taskCard);
});

updateStatistics();
}


// 7. ESCAPE USER INPUT BEFORE ADDING IT TO HTML

function escapeHTML(value) {

return String(value).replace(/[&<>"']/g, function(character) {

const characters = {
"&": "&amp;",
"<": "&lt;",
">": "&gt;",
'"': "&quot;",
"'": "&#39;"
};

return characters[character];
});
}


// 8. OPEN TASK MODAL

function openModal() {

taskForm.reset();

editingTaskId = null;

modalTitle.textContent = "Create a task";

saveTaskBtn.textContent = "Save Task";

formError.textContent = "";

taskModal.classList.add("show");

taskTitle.focus();
}


// 9. CLOSE TASK MODAL

function closeModal() {

taskModal.classList.remove("show");

taskForm.reset();

editingTaskId = null;

formError.textContent = "";
}


// 10. ADD OR UPDATE A TASK

taskForm.addEventListener("submit", function(event) {

event.preventDefault();

const title = taskTitle.value.trim();

const description = taskDescription.value.trim();

const priority = taskPriority.value;

const dueDate = taskDueDate.value;

if (!title) {

formError.textContent = "Please enter a task title.";

return;
}

if (dueDate) {

const selectedDate = new Date(dueDate + "T00:00:00");

const today = new Date();

today.setHours(0, 0, 0, 0);

if (selectedDate < today) {

formError.textContent = "Please select today or a future date.";

return;
}
}

if (editingTaskId !== null) {

tasks = tasks.map(task => {

if (task.id === editingTaskId) {

return {
...task,
title,
description,
priority,
dueDate
};
}

return task;
});

} else {

const newTask = {

id: crypto.randomUUID(),

title,
description,
priority,
dueDate,

completed: false
};

tasks.push(newTask);
}

saveTasks();

displayTasks();

closeModal();
});


// 11. EDIT A TASK

function editTask(id) {

const task = tasks.find(task => task.id === id);

if (!task) return;

editingTaskId = id;

taskTitle.value = task.title;

taskDescription.value = task.description;

taskPriority.value = task.priority;

taskDueDate.value = task.dueDate;

modalTitle.textContent = "Edit task";

saveTaskBtn.textContent = "Update Task";

formError.textContent = "";

taskModal.classList.add("show");
}


// 12. DELETE A TASK

function deleteTask(id) {

const confirmed = confirm("Are you sure you want to delete this task?");

if (!confirmed) return;

tasks = tasks.filter(task => task.id !== id);

saveTasks();

displayTasks();
}


// 13. MARK TASK AS COMPLETED OR PENDING

function toggleTask(id) {

tasks = tasks.map(task => {

if (task.id === id) {

return {
...task,
completed: !task.completed
};
}

return task;
});

saveTasks();

displayTasks();
}


// 14. HANDLE TASK ACTIONS

taskList.addEventListener("click", function(event) {

const button = event.target.closest("button[data-action]");

if (!button) return;

const id = button.dataset.id;

const action = button.dataset.action;

if (action === "edit") {
editTask(id);
}

if (action === "delete") {
deleteTask(id);
}
});


taskList.addEventListener("change", function(event) {

const checkbox = event.target;

if (!checkbox.matches('input[data-action="toggle"]')) return;

toggleTask(checkbox.dataset.id);
});


// 15. FILTER TASKS

function setFilter(filter) {

currentFilter = filter;

document.querySelectorAll("[data-filter]").forEach(button => {

button.classList.toggle(
"active",
button.dataset.filter === filter
);
});

displayTasks();
}


document.querySelectorAll("[data-filter]").forEach(button => {

button.addEventListener("click", function() {

setFilter(this.dataset.filter);
});
});


// 16. SEARCH TASKS

searchInput.addEventListener("input", displayTasks);


// 17. BUTTON EVENTS

addTaskBtn.addEventListener("click", openModal);

closeModalBtn.addEventListener("click", closeModal);

cancelBtn.addEventListener("click", closeModal);

taskModal.addEventListener("click", function(event) {

if (event.target === taskModal) {
closeModal();
}
});


// 18. INITIALISE APPLICATION

displayTasks();
