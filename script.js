const taskInput = document.getElementById("taskInput");
const taskTime = document.getElementById("taskTime");
const taskPriority = document.getElementById("taskPriority");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const darkModeToggle = document.getElementById("darkModeToggle");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("searchInput");

// Load tasks
window.onload = () => {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  if (!tasks.length) showEmptyMessage();
  tasks.forEach(t => addTaskToDOM(t.text, t.completed, t.time, t.priority));
};

// Add Task
addTaskBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", e => { if(e.key==="Enter") addTask(); });
searchInput.addEventListener("input", filterTasks);

function addTask() {
  const text = taskInput.value.trim();
  const time = taskTime.value;
  const priority = taskPriority.value;
  if (!text) { alert("Enter a task!"); return; }
  hideEmptyMessage();
  addTaskToDOM(text, false, time, priority);
  saveTasks();
  taskInput.value = "";
  taskTime.value = "";
  taskInput.focus();
}

// Add task to DOM
function addTaskToDOM(text, completed, time, priority) {
  const li = document.createElement("li");
  if (completed) li.classList.add("completed");
  if (time && !completed && new Date(time) < new Date()) li.classList.add("overdue");

  const nameSpan = document.createElement("span");
  nameSpan.classList.add("task-name");
  nameSpan.textContent = text;

  if (time) {
    const timeEl = document.createElement("small");
    timeEl.textContent = new Date(time).toLocaleString();
    nameSpan.appendChild(document.createElement("br"));
    nameSpan.appendChild(timeEl);
  }

  const badge = document.createElement("span");
  badge.classList.add("priority-badge", `priority-${priority}`);
  badge.textContent = priority;

  const buttonsDiv = document.createElement("div");
  buttonsDiv.classList.add("task-buttons");

  const completeBtn = document.createElement("button");
  completeBtn.textContent = "✔";
  completeBtn.onclick = () => {
    li.classList.toggle("completed");
    li.classList.remove("overdue");
    saveTasks();
  };

  const editBtn = document.createElement("button");
  editBtn.textContent = "✏";
  editBtn.onclick = () => {
    const newText = prompt("Edit task:", nameSpan.childNodes[0].textContent);
    if(newText && newText.trim()!=="") {
      nameSpan.childNodes[0].textContent = newText.trim();
      saveTasks();
    }
  };

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "🗑";
  deleteBtn.onclick = () => {
    li.remove();
    saveTasks();
    if (!taskList.querySelector("li")) showEmptyMessage();
  };

  buttonsDiv.append(completeBtn, editBtn, deleteBtn);
  li.append(nameSpan, badge, buttonsDiv);
  li.draggable = true;
  li.addEventListener("dragstart", dragStart);
  li.addEventListener("dragover", dragOver);
  li.addEventListener("drop", dropTask);
  li.addEventListener("dragend", dragEnd);

  taskList.appendChild(li);
  li.scrollIntoView({behavior:"smooth", block:"center"});
}

// Drag and Drop
let dragged;
function dragStart(e) { dragged = this; e.dataTransfer.effectAllowed = "move"; }
function dragOver(e) { e.preventDefault(); this.style.borderTop = "2px solid #4CAF50"; }
function dragEnd(e) { this.style.borderTop = ""; }
function dropTask(e) {
  e.preventDefault();
  this.style.borderTop = "";
  if(dragged !== this) taskList.insertBefore(dragged, this);
  saveTasks();
}

// Save to LocalStorage
function saveTasks() {
  const tasks = [];
  document.querySelectorAll("#taskList li").forEach(li => {
    const text = li.querySelector(".task-name").childNodes[0].textContent;
    const timeNode = li.querySelector("small");
    const time = timeNode ? new Date(timeNode.textContent).toISOString() : "";
    const badge = li.querySelector(".priority-badge");
    const priority = badge ? badge.textContent : "Medium";
    tasks.push({text, completed: li.classList.contains("completed"), time, priority});
  });
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Empty message
function showEmptyMessage() {
  const msg = document.createElement("p");
  msg.id="emptyMsg";
  msg.textContent="✨ No tasks yet. Add one above!";
  msg.style.textAlign="center";
  msg.style.color="#777";
  taskList.appendChild(msg);
}
function hideEmptyMessage() { const msg=document.getElementById("emptyMsg"); if(msg) msg.remove(); }

// Dark Mode
if(darkModeToggle) darkModeToggle.addEventListener("click", ()=>{ document.body.classList.toggle("dark-mode"); });

// Filter
filterButtons.forEach(btn => btn.addEventListener("click", ()=>{
  filterButtons.forEach(b=>b.classList.remove("active"));
  btn.classList.add("active");
  const filter=btn.dataset.filter;
  document.querySelectorAll("#taskList li").forEach(li=>{
    li.style.display="none";
    if(filter==="all") li.style.display="flex";
    if(filter==="completed" && li.classList.contains("completed")) li.style.display="flex";
    if(filter==="pending" && !li.classList.contains("completed") && !li.classList.contains("overdue")) li.style.display="flex";
    if(filter==="overdue" && li.classList.contains("overdue")) li.style.display="flex";
  });
}));

// Search
function filterTasks() {
  const query = searchInput.value.toLowerCase();
  document.querySelectorAll("#taskList li").forEach(li=>{
    const text = li.querySelector(".task-name").childNodes[0].textContent.toLowerCase();
    li.style.display = text.includes(query) ? "flex" : "none";
  });
}
