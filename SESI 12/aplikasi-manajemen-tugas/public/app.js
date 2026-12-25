const authSection = document.getElementById("auth-section");
const dashboardSection = document.getElementById("dashboard-section");

const tabLogin = document.getElementById("tab-login");
const tabRegister = document.getElementById("tab-register");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const authAlert = document.getElementById("auth-alert");
const dashAlert = document.getElementById("dash-alert");

const userNameEl = document.getElementById("user-name");
const userUsernameEl = document.getElementById("user-username");
const logoutBtn = document.getElementById("logout-btn");

const taskForm = document.getElementById("task-form");
const formTitle = document.getElementById("form-title");
const taskIdInput = document.getElementById("task-id");
const taskJudulInput = document.getElementById("task-judul");
const taskDeskripsiInput = document.getElementById("task-deskripsi");
const taskStatusInput = document.getElementById("task-status");
const taskDeadlineInput = document.getElementById("task-deadline");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const refreshBtn = document.getElementById("refresh-btn");

const taskListEl = document.getElementById("task-list");
const taskCountEl = document.getElementById("task-count");
const activityListEl = document.getElementById("activity-list");

function showAlert(el, message, type = "error") {
  el.textContent = message;
  el.className = `alert ${type}`;
}

function clearAlert(el) {
  el.textContent = "";
  el.className = "alert hidden";
}

function switchAuthTab(mode) {
  clearAlert(authAlert);
  if (mode === "login") {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
  } else {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
  }
}

tabLogin.addEventListener("click", () => switchAuthTab("login"));
tabRegister.addEventListener("click", () => switchAuthTab("register"));

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Terjadi kesalahan");
  }
  return data;
}

function showDashboard(user) {
  authSection.classList.add("hidden");
  dashboardSection.classList.remove("hidden");
  userNameEl.textContent = user.nama_user;
  userUsernameEl.textContent = `@${user.username}`;
  loadTasks();
  loadActivities();
}

function showAuth() {
  dashboardSection.classList.add("hidden");
  authSection.classList.remove("hidden");
  resetTaskForm();
}

async function checkSession() {
  try {
    const res = await apiRequest("/api/auth/me");
    showDashboard(res.user);
  } catch {
    showAuth();
  }
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert(authAlert);
  try {
    const res = await apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        username: document.getElementById("login-username").value,
        password: document.getElementById("login-password").value
      })
    });
    loginForm.reset();
    showDashboard(res.user);
  } catch (err) {
    showAlert(authAlert, err.message, "error");
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert(authAlert);
  try {
    await apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        nama_user: document.getElementById("reg-nama").value,
        username: document.getElementById("reg-username").value,
        password: document.getElementById("reg-password").value
      })
    });
    registerForm.reset();
    switchAuthTab("login");
    showAlert(authAlert, "Registrasi berhasil! Silakan login dengan akun baru Anda.", "success");
  } catch (err) {
    showAlert(authAlert, err.message, "error");
  }
});

logoutBtn.addEventListener("click", async () => {
  try {
    await apiRequest("/api/auth/logout", { method: "POST" });
  } finally {
    showAuth();
    showAlert(authAlert, "Anda berhasil logout.", "success");
  }
});

function statusBadgeClass(status) {
  if (status === "Selesai") return "badge badge-done";
  if (status === "Sedang dikerjakan") return "badge badge-progress";
  return "badge badge-todo";
}

function resetTaskForm() {
  taskIdInput.value = "";
  taskForm.reset();
  formTitle.textContent = "Tambah Tugas Baru";
  cancelEditBtn.classList.add("hidden");
}

cancelEditBtn.addEventListener("click", resetTaskForm);

async function loadTasks() {
  try {
    const res = await apiRequest("/api/tugas");
    const tasks = res.data;
    taskCountEl.textContent = tasks.length;

    if (tasks.length === 0) {
      taskListEl.innerHTML = `<p class="subtitle">Belum ada tugas. Tambahkan tugas baru di sebelah kiri.</p>`;
      return;
    }

    taskListEl.innerHTML = tasks
      .map(
        (task) => `
      <div class="task-item">
        <div>
          <div class="task-title">${escapeHtml(task.judul)}</div>
          <div class="task-desc">${escapeHtml(task.deskripsi || "-")}</div>
          <div class="task-meta">
            <span class="${statusBadgeClass(task.status)}">${escapeHtml(task.status)}</span>
            <span>Deadline: ${escapeHtml(task.tanggal_deadline || "-")}</span>
            <span>Oleh: ${escapeHtml(task.nama_user)}</span>
          </div>
        </div>
        <div class="task-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="editTask(${task.id_tugas})">Edit</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="deleteTask(${task.id_tugas})">Hapus</button>
        </div>
      </div>`
      )
      .join("");
  } catch (err) {
    showAlert(dashAlert, err.message, "error");
  }
}

async function loadActivities() {
  try {
    const res = await apiRequest("/api/aktivitas");
    const logs = res.data;
    if (logs.length === 0) {
      activityListEl.innerHTML = `<li>Belum ada aktivitas tercatat.</li>`;
      return;
    }
    activityListEl.innerHTML = logs
      .map(
        (log) =>
          `<li><strong>${escapeHtml(log.nama_user || "Pengguna")}</strong> melakukan <strong>${escapeHtml(log.aksi)}</strong> pada tugas <em>${escapeHtml(log.judul_tugas || "(tugas dihapus)")}</em> — <small>${escapeHtml(log.tanggal_aktivitas)}</small></li>`
      )
      .join("");
  } catch {
    activityListEl.innerHTML = "";
  }
}

taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert(dashAlert);

  const payload = {
    judul: taskJudulInput.value,
    deskripsi: taskDeskripsiInput.value,
    status: taskStatusInput.value,
    tanggal_deadline: taskDeadlineInput.value || null
  };

  try {
    if (taskIdInput.value) {
      await apiRequest(`/api/tugas/${taskIdInput.value}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
      showAlert(dashAlert, "Tugas berhasil diperbarui.", "success");
    } else {
      await apiRequest("/api/tugas", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      showAlert(dashAlert, "Tugas baru berhasil ditambahkan.", "success");
    }
    resetTaskForm();
    await loadTasks();
    await loadActivities();
  } catch (err) {
    showAlert(dashAlert, err.message, "error");
  }
});

window.editTask = async (id) => {
  clearAlert(dashAlert);
  try {
    const res = await apiRequest(`/api/tugas/${id}`);
    const task = res.data;
    taskIdInput.value = task.id_tugas;
    taskJudulInput.value = task.judul;
    taskDeskripsiInput.value = task.deskripsi || "";
    taskStatusInput.value = task.status;
    taskDeadlineInput.value = task.tanggal_deadline || "";
    formTitle.textContent = "Edit Tugas";
    cancelEditBtn.classList.remove("hidden");
  } catch (err) {
    showAlert(dashAlert, err.message, "error");
  }
};

window.deleteTask = async (id) => {
  clearAlert(dashAlert);
  try {
    await apiRequest(`/api/tugas/${id}`, { method: "DELETE" });
    showAlert(dashAlert, "Tugas berhasil dihapus.", "success");
    await loadTasks();
    await loadActivities();
  } catch (err) {
    showAlert(dashAlert, err.message, "error");
  }
};

refreshBtn.addEventListener("click", () => {
  loadTasks();
  loadActivities();
});

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

checkSession();
