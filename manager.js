// Logika Manager: CRUD karyawan, CRUD task, filter, search, dashboard statistik, modal popup.
// manager.js untuk CRUD karyawan, CRUD tugas, dashboard, filter, dan tabel.

// Auth check
const user = JSON.parse(localStorage.getItem("currentUser"));
if (!user || user.role_id !== 1) window.location.href = "index.html";

// Sidebar logic
const sidebar = document.querySelector(".sidebar");
const toggleBtn = document.getElementById("toggleBtn");
const contentArea = document.getElementById("contentArea");
const menuItems = document.querySelectorAll(".menu-item");


toggleBtn.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
  toggleBtn.textContent = sidebar.classList.contains("collapsed") ? "⮞" : "⮜";
});

menuItems.forEach(item => {
  item.addEventListener("click", () => {
    menuItems.forEach(i => i.classList.remove("active"));
    item.classList.add("active");
    loadPage(item.dataset.page);
  });
});

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// Load all data
let allUsers = JSON.parse(localStorage.getItem("users")) || [];
let employees = allUsers.filter(e => e.role_id === 2);
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

loadPage("dashboard");

function loadPage(page) {
  if (page === "dashboard") showDashboard();
  if (page === "employees") showEmployees();
  if (page === "tasks") showTasks();
}

/* -----------------------
     DASHBOARD
----------------------- */
function showDashboard() {
  employees = allUsers.filter(e => e.role_id === 2);
  const pendingTasks = tasks.filter(t => t.status === "Pending").length;
  const completedTasks = tasks.filter(t => t.status === "Completed").length;
  const inProgressTasks = tasks.filter(t => t.status === "In Progress").length;
  const total = tasks.length;
  const completedPct = total === 0 ? 0 : Math.round((completedTasks / total) * 100);

  contentArea.innerHTML = `
    <div style="margin-top: 1rem;">
      <h2 style="margin-bottom: 1rem; color: #333;">Welcome back, Manager!</h2>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1rem;">
        <div style="background: white; padding: 1rem; border-radius: 12px;">
          <div style="font-size: 1.6rem; font-weight: 600; color:#d36fa8;">${employees.length}</div>
          <div>Total Employees</div>
        </div>

        <div style="background: white; padding: 1rem; border-radius: 12px;">
          <div style="font-size: 1.6rem; font-weight: 600; color:#d36fa8;">${tasks.length}</div>
          <div>Total Tasks</div>
        </div>

        <div style="background: white; padding: 1rem; border-radius: 12px;">
          <div style="font-size: 1.6rem; font-weight: 600; color:#d36fa8;">${pendingTasks}</div>
          <div>Pending</div>
        </div>

        <div style="background: white; padding: 1rem; border-radius: 12px;">
          <div style="font-size: 1.6rem; font-weight: 600; color:#d36fa8;">${completedTasks}</div>
          <div>Completed</div>
        </div>
      </div>

      <div class="progress-wrapper" style="margin-bottom:1rem;">
        <div style="display:flex; justify-content:space-between;">
          <div><b>Overall Progress</b></div>
          <div><b>${completedTasks}/${total} completed</b></div>
        </div>
        <div class="progress"><span id="overallProgress" style="width:${completedPct}%"></span></div>
      </div>

      ${tasks.length > 0
      ? `
        <div style="background: white; padding: 1rem; border-radius: 12px;">
          <h3>Recent Tasks</h3>
          <table class="table">
            <thead><tr><th>Title</th><th>Assigned</th><th>Status</th><th>Category</th><th>Deadline</th></tr></thead>
            <tbody>
              ${tasks
        .slice(-5)
        .reverse()
        .map(
          (t) => `
                <tr>
                  <td>${escapeHtml(t.title)}</td>
                  <td>${escapeHtml(t.assigned)}</td>
                  <td>${statusBadge(t.status)}</td>
                  <td>${escapeHtml(t.category || "-")}</td>
                  <td>${t.deadline ? new Date(t.deadline).toLocaleDateString() : "-"}</td>
                </tr>`
        )
        .join("")}
            </tbody>
          </table>
        </div>`
      : ""
    }
    </div>
  `;
}

/* -----------------------
   EMPLOYEE CRUD
----------------------- */
function showEmployees() {
  employees = allUsers.filter(e => e.role_id === 2);
  contentArea.innerHTML = `
    <h2>Manage Employees</h2>

    <div style="margin:0.8rem 0;">
      <button class="btn" onclick="openEmployeeModal()">Add Employee</button>
    </div>

    <table class="table">
      <thead><tr><th>Email</th><th>Password</th><th>Action</th></tr></thead>
      <tbody>
        ${employees
      .map(
        (e) => `
          <tr>
            <td>${escapeHtml(e.email)}</td>
            <td>${escapeHtml(e.password)}</td>
            <td>
              <button class="btn" onclick="editEmployee(${e.id})">Edit</button>
              <button class="btn" style="background:#ff6b8a" onclick="deleteEmployee(${e.id})">Delete</button>
            </td>
          </tr>`
      )
      .join("")}
      </tbody>
    </table>
  `;
}

function openEmployeeModal(editId = null) {
  const modalId = "employeeModal";
  closeModal(modalId);

  const modalHTML = `
    <div class="modal active" id="${modalId}" onclick="closeModalOnBackdrop(event, '${modalId}')">
      <div class="modal-content" onclick="event.stopPropagation()">

        <h2>${editId ? "Edit Employee" : "Add Employee"}</h2>

        <input type="email" id="empEmail" placeholder="Email">
        <input type="text" id="empPassword" placeholder="Password">

        <div class="btn-row">
          <button class="btn" onclick="${editId ? `saveEmployee(${editId})` : "saveEmployee()"}">Save</button>
          <button class="btn cancel-btn" onclick="closeModal('${modalId}')">Cancel</button>
        </div>

      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", modalHTML);

  if (editId) {
    const emp = allUsers.find((e) => e.id === editId);
    document.getElementById("empEmail").value = emp.email;
    document.getElementById("empPassword").value = emp.password;
  }
}


function saveEmployee(id = null) {
  const email = document.getElementById("empEmail").value.trim();
  const password = document.getElementById("empPassword").value.trim();

  if (!email || !password) return showNotification("Fill all fields", "error");

  const emailExists = allUsers.find((u) => u.email === email && u.id !== id);
  if (emailExists) return showNotification("Email already exists", "error");

  if (id) {
    const idx = allUsers.findIndex((e) => e.id === id);
    allUsers[idx].email = email;
    allUsers[idx].password = password;
  } else {
    const newId = allUsers.length > 0 ? Math.max(...allUsers.map((u) => u.id)) + 1 : 3;
    allUsers.push({ id: newId, email, password, role_id: 2 });
  }

  localStorage.setItem("users", JSON.stringify(allUsers));
  showEmployees();
  closeModal("employeeModal");
  showNotification(id ? "Employee updated!" : "Employee added!", "success");
}

function editEmployee(id) {
  openEmployeeModal(id);
}

function deleteEmployee(id) {
  if (confirm("Delete this employee?")) {
    allUsers = allUsers.filter((e) => e.id !== id);
    localStorage.setItem("users", JSON.stringify(allUsers));
    showEmployees();
    showNotification("Employee deleted!", "success");
  }
}

/* -----------------------
      TASK CRUD
----------------------- */
function showTasks() {
  employees = allUsers.filter(e => e.role_id === 2);
  const categories = Array.from(new Set(tasks.map(t => t.category).filter(Boolean)));

  contentArea.innerHTML = `
    <h2>Manage Tasks</h2>

    <!-- FIXED: Add Task Button -->
    <div style="margin:0.8rem 0;">
      <button class="btn" onclick="openTaskModal()">Add Task</button>
    </div>

    <div style="margin:0.6rem 0;" class="row">
      <div class="controls">
        <input type="text" id="taskSearch" placeholder="Search..." oninput="renderTaskTable()">
        <select id="filterStatus" onchange="renderTaskTable()">
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
        <select id="filterCategory" onchange="renderTaskTable()">
          <option value="">All Category</option>
          ${categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}
        </select>
      </div>
    </div>

    <table class="table">
      <thead>
        <tr>
          <th>Title</th>
          <th>Assigned</th>
          <th>Status</th>
          <th>Category</th>
          <th>Deadline</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody id="tasksTbody"></tbody>
    </table>
  `;

  renderTaskTable();
}

function renderTaskTable() {
  const search = (document.getElementById("taskSearch")?.value || "").toLowerCase();
  const statusF = document.getElementById("filterStatus")?.value || "";
  const catF = document.getElementById("filterCategory")?.value || "";

  const filtered = tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(search);
    const matchStatus = statusF ? t.status === statusF : true;
    const matchCat = catF ? (t.category || "") === catF : true;
    return matchSearch && matchStatus && matchCat;
  });

  const tbody = document.getElementById("tasksTbody");
  tbody.innerHTML = filtered
    .map(
      (t) => `
    <tr>
      <td>${escapeHtml(t.title)}</td>
      <td>${escapeHtml(t.assigned)}</td>
      <td>${statusBadge(t.status)}</td>
      <td>${escapeHtml(t.category || "-")}</td>
      <td>${t.deadline ? new Date(t.deadline).toLocaleDateString() : "-"}</td>
      <td>
        <button class="btn" onclick="editTask(${t.id})">Edit</button>
        <button class="btn" style="background:#ff6b8a" onclick="deleteTask(${t.id})">Delete</button>
      </td>
    </tr>`
    )
    .join("");
}

function openTaskModal(editId = null) {
  const modalId = "taskModal";
  closeModal(modalId);

  const empList = allUsers.filter((e) => e.role_id === 2);

  const modalHTML = `
    <div class="modal active" id="${modalId}" onclick="closeModalOnBackdrop(event, '${modalId}')">
      <div class="modal-content"

        <h2>${editId ? "Edit Task" : "Add Task"}</h2>

        <input type="text" id="taskTitle" placeholder="Task title">

        <select id="assignedUser">
          <option value="">Assign to user...</option>
          ${empList.map(e => `<option value="${e.email}">${e.email}</option>`).join("")}
        </select>

        <input type="date" id="taskDeadline">
        <input type="text" id="taskCategory" placeholder="Category">
        <select id="taskPriority">
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <div style="display:flex; gap:0.5rem;">
          <button class="btn" onclick="${editId ? `saveTask(${editId})` : "saveTask()"}">Save</button>
          <button class="btn" style="background:#ff6b8a" onclick="closeModal('${modalId}')">Cancel</button>
        </div>

      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", modalHTML);

  if (editId) {
    const t = tasks.find((x) => x.id === editId);
    document.getElementById("taskTitle").value = t.title;
    document.getElementById("assignedUser").value = t.assigned;
    document.getElementById("taskDeadline").value = t.deadline || "";
    document.getElementById("taskCategory").value = t.category || "";
    document.getElementById("taskPriority").value = t.priority || "Medium";
  }
}

function saveTask(id = null) {
  const title = document.getElementById("taskTitle").value.trim();
  const assigned = document.getElementById("assignedUser").value;
  const deadline = document.getElementById("taskDeadline").value;
  const category = document.getElementById("taskCategory").value.trim();
  const priority = document.getElementById("taskPriority").value;

  if (!title || !assigned) return showNotification("Fill Title & Assigned", "error");

  if (id) {
    const idx = tasks.findIndex((t) => t.id === id);
    tasks[idx].title = title;
    tasks[idx].assigned = assigned;
    tasks[idx].deadline = deadline || "";
    tasks[idx].category = category || "";
    tasks[idx].priority = priority;
    showNotification("Task updated!", "success");
  } else {
    tasks.push({
      id: Date.now(),
      title,
      assigned,
      status: "Pending",
      deadline: deadline || "",
      category,
      priority,
    });
    showNotification("Task added!", "success");
  }

  localStorage.setItem("tasks", JSON.stringify(tasks));
  closeModal("taskModal");
  showTasks();
}

function editTask(id) {
  openTaskModal(id);
}

function deleteTask(id) {
  if (confirm("Delete task?")) {
    tasks = tasks.filter((t) => t.id !== id);
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTaskTable();
    showNotification("Task deleted!", "success");
  }
}

/* -----------------------
      UTILITIES
----------------------- */
function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.remove();
}

function closeModalOnBackdrop(ev, id) {
  if (ev.target.id === id) closeModal(id);
}

function showNotification(msg, type = "info") {
  const old = document.querySelector(".notification");
  if (old) old.remove();

  const n = document.createElement("div");
  n.className = "notification";
  n.textContent = msg;

  if (type === "success") {
    n.style.background = "linear-gradient(135deg, #ffdced, #f7a9cf)";
    n.style.color = "#5a3350";
  } else if (type === "error") {
    n.style.background = "linear-gradient(135deg, #ffb6c8, #ff6b8a)";
  } else {
    n.style.background = "linear-gradient(135deg, #f7a9cf, #d36fa8)";
  }

  document.body.appendChild(n);
  setTimeout(() => n.remove(), 3000);
}

function statusBadge(status) {
  const bg = status === "Completed" ? "#eaf8f2" : status === "In Progress" ? "#fff5ed" : "#fff4fb";
  const txt = status === "Completed" ? "#27ae60" : status === "In Progress" ? "#f39c12" : "#d36fa8";
  return `<span class="badge" style="background:${bg}; color:${txt};">${escapeHtml(status)}</span>`;
}

function escapeHtml(txt) {
  if (!txt) return "";
  return String(txt)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
