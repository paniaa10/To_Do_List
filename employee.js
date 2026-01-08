// Logika Employee: filter tugas berdasarkan email, update status, progress bar, search & filter.
// employee.js hanya menampilkan tugas milik user dan update statusnya.

const user = JSON.parse(localStorage.getItem("currentUser"));
if (!user || user.role_id !== 2) window.location.href = "index.html";

const sidebar = document.querySelector(".sidebar");
const toggleBtn = document.getElementById("toggleBtn");
const contentArea = document.getElementById("contentArea");

toggleBtn.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
  toggleBtn.textContent = sidebar.classList.contains("collapsed") ? "⮞" : "⮜";
});

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

loadTasks();

function loadTasks() {
  tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  renderEmployeeUI();
}

function renderEmployeeUI() {
  const myTasks = tasks.filter(t => t.assigned === user.email);
  const categories = Array.from(new Set(myTasks.map(t => t.category).filter(Boolean)));
  const completedCount = myTasks.filter(t => t.status === "Completed").length;
  const totalCount = myTasks.length;
  const pct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  contentArea.innerHTML = `
    <div style="margin-top: 0.5rem;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem;">
        <div>
          <h2>My Tasks</h2>
          <div style="color:#666; margin-top:0.25rem;">${completedCount}/${totalCount} completed</div>
        </div>
        <div style="min-width:240px;">
          <div class="progress"><span style="width:${pct}%"></span></div>
        </div>
      </div>

      <div class="controls" style="margin-top:1rem;">
        <input type="text" id="empSearch" placeholder="Search title..." oninput="renderTaskList()">
        <select id="empFilterStatus" onchange="renderTaskList()">
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
        <select id="empFilterCategory" onchange="renderTaskList()">
          <option value="">All Category</option>
          ${categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
        </select>
      </div>

      <div id="tasksContainer" style="margin-top:1rem;"></div>
    </div>
  `;

  renderTaskList();
}

function renderTaskList() {
  tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const myTasks = tasks.filter(t => t.assigned === user.email);
  const search = (document.getElementById("empSearch")?.value || "").toLowerCase();
  const statusF = document.getElementById("empFilterStatus")?.value || "";
  const catF = document.getElementById("empFilterCategory")?.value || "";

  const filtered = myTasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search);
    const matchStatus = statusF ? t.status === statusF : true;
    const matchCat = catF ? (t.category || "") === catF : true;
    return matchSearch && matchStatus && matchCat;
  });

  const container = document.getElementById("tasksContainer");
  if (filtered.length === 0) {
    container.innerHTML = `<div style="background:white; padding:1rem; border-radius:12px;">No tasks found.</div>`;
    return;
  }

  container.innerHTML = `
    <table class="table">
      <thead><tr><th>Title</th><th>Status</th><th>Category</th><th>Deadline</th><th>Action</th></tr></thead>
      <tbody>
        ${filtered.map(t => `
          <tr>
            <td>${escapeHtml(t.title)}</td>
            <td>${statusBadge(t.status)}</td>
            <td>${escapeHtml(t.category || "-")}</td>
            <td>${t.deadline ? new Date(t.deadline).toLocaleDateString() : "-"}</td>
            <td>
              <select onchange="updateStatus(${t.id}, this.value)">
                <option value="Pending" ${t.status === "Pending" ? "selected" : ""}>Pending</option>
                <option value="In Progress" ${t.status === "In Progress" ? "selected" : ""}>In Progress</option>
                <option value="Completed" ${t.status === "Completed" ? "selected" : ""}>Completed</option>
              </select>
            </td>
          </tr>`).join("")}
      </tbody>
    </table>
  `;
}

function updateStatus(id, status) {
  tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  tasks[idx].status = status;
  localStorage.setItem("tasks", JSON.stringify(tasks));
  showNotification("Status updated", "success");
  renderEmployeeUI();
}

/* -------------------
   Utilities (shared style with manager)
------------------- */

function showNotification(message, type = "info") {
  const existing = document.querySelector(".notification");
  if (existing) existing.remove();

  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.textContent = message;

  if (type === "success") {
    notification.style.background = "linear-gradient(135deg, #ffdced 0%, #f7a9cf 100%)";
    notification.style.color = "#5a3350";
  } else if (type === "error") {
    notification.style.background = "linear-gradient(135deg, #ffb6c8 0%, #ff6b8a 100%)";
  } else {
    notification.style.background = "linear-gradient(135deg, #f7a9cf 0%, #d36fa8 100%)";
  }

  document.body.appendChild(notification);
  setTimeout(() => notification.remove(), 3000);
}

function statusBadge(status) {
  const color = status === "Completed" ? '#eaf8f2' : status === "In Progress" ? '#fff5ed' : '#fff4fb';
  const textColor = status === "Completed" ? '#27ae60' : status === "In Progress" ? '#f39c12' : '#d36fa8';
  return `<span class="badge" style="background:${color}; color:${textColor};">${escapeHtml(status)}</span>`;
}

function escapeHtml(text) {
  if (!text && text !== 0) return "";
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
