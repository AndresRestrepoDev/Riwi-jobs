function guardAdmin() {
  const token = localStorage.getItem("auth_token");
  const role = (localStorage.getItem("auth_role") || "").toLowerCase();

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  if (role !== "admin") {
    redirectByRole(role);
  }
}

function initAdminDashboard() {
  // reutilizamos exactamente el mismo dashboard del gestor
  // pero cambiaremos el título de bienvenida y cargaremos lo demás igual.

  // Importante: este archivo requiere que gestor-dashboard.js exista.
  // Reutilizamos su init:
  initGestorDashboard();

  const user = JSON.parse(localStorage.getItem("auth_user") || "{}");
  const welcome = document.getElementById("welcomeTitle");

  if (welcome) {
    welcome.textContent = `Hola, ${user?.name || "Admin"}`;
  }

  initUsersAdmin();
}

let USERS_CACHE = [];
let USER_EDITING_ID = null;

function setUserModalMessage(type, text) {
  const el = document.getElementById("userModalMessage");
  el.classList.remove("hidden", "success", "error");
  el.classList.add(type === "success" ? "success" : "error");
  el.textContent = text;
  setTimeout(() => el.classList.add("hidden"), 4000);
}

async function fetchAllUsers() {
  const { ok, data } = await apiRequest(CONFIG.ENDPOINTS.USERS, { method: "GET" });
  if (!ok) return [];
  return data?.data || [];
}

function applyUsersSearch(users) {
  const search = document.getElementById("searchUsers").value.trim().toLowerCase();
  if (!search) return users;

  return users.filter((u) => {
    return (
      (u.name || "").toLowerCase().includes(search) ||
      (u.email || "").toLowerCase().includes(search)
    );
  });
}

function userRowTemplate(user) {
  return `
    <tr>
      <td>${user.name || "N/A"}</td>
      <td>${user.email || "N/A"}</td>
      <td><span class="tag">${user.role || "N/A"}</span></td>
      <td>
        <div class="card-actions">
          <button class="btn btn-outline btn-sm user-edit-btn" data-id="${user.id}">Editar</button>
          <button class="btn btn-primary btn-sm user-delete-btn" data-id="${user.id}">Eliminar</button>
        </div>
      </td>
    </tr>
  `;
}

async function renderUsersTable() {
  hide("usersEmpty");
  show("usersLoader");

  USERS_CACHE = await fetchAllUsers();

  hide("usersLoader");

  const filtered = applyUsersSearch(USERS_CACHE);
  const body = document.getElementById("usersTableBody");
  body.innerHTML = "";

  if (!filtered.length) {
    show("usersEmpty");
    return;
  }

  body.innerHTML = filtered.map(userRowTemplate).join("");

  document.querySelectorAll(".user-edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => openEditUserModal(btn.dataset.id));
  });

  document.querySelectorAll(".user-delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => deleteUser(btn.dataset.id));
  });
}

function resetUserForm() {
  document.getElementById("userForm").reset();
  document.getElementById("userPassword").required = true;
  document.getElementById("userPassword").placeholder = "";
}

function openUserModal() {
  show("userModal");
}

function closeUserModal() {
  hide("userModal");
  USER_EDITING_ID = null;
  resetUserForm();
}

function openCreateUserModal() {
  USER_EDITING_ID = null;
  document.getElementById("userModalTitle").textContent = "Nuevo usuario";
  resetUserForm();
  openUserModal();
}

function openEditUserModal(id) {
  const user = USERS_CACHE.find((u) => u.id === id);
  if (!user) {
    setPageMessage("error", "No se encontró el usuario.");
    return;
  }

  USER_EDITING_ID = id;
  document.getElementById("userModalTitle").textContent = "Editar usuario";
  document.getElementById("userName").value = user.name || "";
  document.getElementById("userEmail").value = user.email || "";
  document.getElementById("userRole").value = user.role || "coder";

  const passwordInput = document.getElementById("userPassword");
  passwordInput.value = "";
  passwordInput.required = false;
  passwordInput.placeholder = "Deja en blanco para mantener";

  openUserModal();
}

function getUserFormPayload() {
  const password = document.getElementById("userPassword").value;

  const payload = {
    name: document.getElementById("userName").value.trim(),
    email: document.getElementById("userEmail").value.trim(),
    role: document.getElementById("userRole").value,
  };

  if (password) {
    payload.password = password;
  }

  return payload;
}

async function saveUser(e) {
  e.preventDefault();

  const payload = getUserFormPayload();

  if (!payload.name || !payload.email) {
    setUserModalMessage("error", "Completa los campos obligatorios.");
    return;
  }

  if (!USER_EDITING_ID && !payload.password) {
    setUserModalMessage("error", "La contraseña es obligatoria.");
    return;
  }

  const btn = document.getElementById("saveUserBtn");
  btn.disabled = true;
  btn.textContent = "Guardando...";

  let request;
  if (USER_EDITING_ID) {
    request = apiRequest(CONFIG.ENDPOINTS.USER_BY_ID(USER_EDITING_ID), {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  } else {
    request = apiRequest(CONFIG.ENDPOINTS.USERS, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  const { ok, data } = await request;

  btn.disabled = false;
  btn.textContent = "Guardar";

  if (!ok) {
    setUserModalMessage("error", data?.message || "No se pudo guardar el usuario.");
    return;
  }

  setUserModalMessage("success", "Usuario guardado correctamente.");
  closeUserModal();
  await renderUsersTable();
}

async function deleteUser(id) {
  const user = USERS_CACHE.find((u) => u.id === id);
  const label = user ? `${user.name} (${user.email})` : "este usuario";

  if (!confirm(`¿Seguro que deseas eliminar ${label}?`)) return;

  const { ok, data } = await apiRequest(CONFIG.ENDPOINTS.USER_BY_ID(id), {
    method: "DELETE",
  });

  if (!ok) {
    setPageMessage("error", data?.message || "No se pudo eliminar el usuario.");
    return;
  }

  setPageMessage("success", "Usuario eliminado.");
  await renderUsersTable();
}

function initUsersAdmin() {
  const openBtn = document.getElementById("openCreateUserModalBtn");
  if (!openBtn) return;

  openBtn.addEventListener("click", openCreateUserModal);
  document.getElementById("closeUserModalBtn").addEventListener("click", closeUserModal);
  document.getElementById("closeUserModalBackdrop").addEventListener("click", closeUserModal);
  document.getElementById("userForm").addEventListener("submit", saveUser);
  document.getElementById("searchUsers").addEventListener("input", renderUsersTable);
}
