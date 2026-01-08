function guardGestor() {
  const token = localStorage.getItem("auth_token");
  const role = (localStorage.getItem("auth_role") || "").toLowerCase();

  if (!token) {
    window.location.href = "login.html";
    return;
  }

  if (role !== "gestor" && role !== "admin") {
    redirectByRole(role);
    return;
  }
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("auth_user") || "{}");
  } catch {
    return {};
  }
}

function setPageMessage(type, text) {
  const el = document.getElementById("pageMessage");
  el.classList.remove("hidden", "success", "error");
  el.classList.add(type === "success" ? "success" : "error");
  el.textContent = text;
  setTimeout(() => el.classList.add("hidden"), 3500);
}

function setModalMessage(type, text) {
  const el = document.getElementById("modalMessage");
  el.classList.remove("hidden", "success", "error");
  el.classList.add(type === "success" ? "success" : "error");
  el.textContent = text;
  setTimeout(() => el.classList.add("hidden"), 4000);
}

function show(id) { document.getElementById(id).classList.remove("hidden"); }
function hide(id) { document.getElementById(id).classList.add("hidden"); }

function setActiveTab(viewId) {
  const views = ["vacanciesView", "appsView", "userView"];
  views.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;

    if (id === viewId) el.classList.remove("hidden");
    else el.classList.add("hidden");
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewId);
  });
}

/* ---------------- VACANCIES ---------------- */
let VACANCIES_CACHE = [];
let EDITING_ID = null;

async function fetchAllVacancies() {
  const { ok, data } = await apiRequest(CONFIG.ENDPOINTS.VACANCIES_ALL, { method: "GET" });
  if (!ok) return [];
  return data?.data || [];
}

function vacancyRowTemplate(v) {
  const status = v.isActive ? "Activa" : "Inactiva";

  return `
    <tr>
      <td>${v.title || "N/A"}</td>
      <td>${v.company || "N/A"}</td>
      <td>${v.modality || "N/A"}</td>
      <td>${v.seniority || "N/A"}</td>
      <td>${v.maxApplicants ?? "N/A"}</td>
      <td><span class="tag">${status}</span></td>
      <td>
        <div class="card-actions">
          <button class="btn btn-outline btn-sm edit-btn" data-id="${v.id}">Editar</button>
          <button class="btn btn-primary btn-sm status-btn" data-id="${v.id}">
            ${v.isActive ? "Inactivar" : "Activar"}
          </button>
          <button class="btn btn-outline btn-sm delete-btn" data-id="${v.id}">Eliminar</button>
        </div>
      </td>
    </tr>
  `;
}

function applyVacancyFilters(vacancies) {
  const status = document.getElementById("statusFilter").value;
  const search = document.getElementById("searchVacancies").value.trim().toLowerCase();

  return vacancies.filter((v) => {
    const matchesStatus =
      status === "all" ||
      (status === "active" && v.isActive) ||
      (status === "inactive" && !v.isActive);

    const matchesSearch =
      (v.title || "").toLowerCase().includes(search) ||
      (v.company || "").toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });
}

async function renderVacanciesTable() {
  hide("vacanciesEmpty");
  show("vacanciesLoader");

  VACANCIES_CACHE = await fetchAllVacancies();

  hide("vacanciesLoader");

  const filtered = applyVacancyFilters(VACANCIES_CACHE);
  const body = document.getElementById("vacanciesTableBody");
  body.innerHTML = "";

  if (!filtered.length) {
    show("vacanciesEmpty");
    return;
  }

  body.innerHTML = filtered.map(vacancyRowTemplate).join("");

  // edit listeners
  document.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => openEditModal(btn.dataset.id));
  });

  // status listeners
  document.querySelectorAll(".status-btn").forEach((btn) => {
    btn.addEventListener("click", () => toggleVacancyStatus(btn.dataset.id));
  });

  // delete listeners
  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => deleteVacancy(btn.dataset.id));
  });
}

/* ---------------- MODAL CREATE/EDIT ---------------- */
function openModal() {
  show("vacancyModal");
}
function closeModal() {
  hide("vacancyModal");
  EDITING_ID = null;
  document.getElementById("vacancyForm").reset();
}

function fillForm(v) {
  document.getElementById("title").value = v.title || "";
  document.getElementById("description").value = v.description || "";
  document.getElementById("technologies").value = v.technologies || "";
  document.getElementById("seniority").value = v.seniority || "junior";
  document.getElementById("location").value = v.location || "";
  document.getElementById("modality").value = v.modality || "remote";
  document.getElementById("salaryRange").value = v.salaryRange || "";
  document.getElementById("company").value = v.company || "";
  document.getElementById("maxApplicants").value = v.maxApplicants ?? 1;
}

function getFormPayload() {
  return {
    title: document.getElementById("title").value.trim(),
    description: document.getElementById("description").value.trim(),
    technologies: document.getElementById("technologies").value.trim(),
    seniority: document.getElementById("seniority").value,
    location: document.getElementById("location").value.trim(),
    modality: document.getElementById("modality").value,
    salaryRange: document.getElementById("salaryRange").value.trim(),
    company: document.getElementById("company").value.trim(),
    maxApplicants: Number(document.getElementById("maxApplicants").value),
  };
}

async function openEditModal(id) {
  const vacancy = VACANCIES_CACHE.find((v) => v.id === id);
  if (!vacancy) {
    setPageMessage("error", "No se encontró la vacante.");
    return;
  }

  EDITING_ID = id;
  document.getElementById("modalTitle").textContent = "Editar vacante";
  fillForm(vacancy);
  openModal();
}

function openCreateModal() {
  EDITING_ID = null;
  document.getElementById("modalTitle").textContent = "Nueva vacante";
  document.getElementById("vacancyForm").reset();
  openModal();
}

async function saveVacancy(e) {
  e.preventDefault();

  const payload = getFormPayload();

  // Validación mínima
  if (!payload.title || !payload.company || !payload.location) {
    setModalMessage("error", "Completa los campos obligatorios.");
    return;
  }

  const btn = document.getElementById("saveVacancyBtn");
  btn.disabled = true;
  btn.textContent = "Guardando...";

  let request;
  if (EDITING_ID) {
    request = apiRequest(CONFIG.ENDPOINTS.UPDATE_VACANCY(EDITING_ID), {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  } else {
    request = apiRequest(CONFIG.ENDPOINTS.CREATE_VACANCY, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  const { ok, data } = await request;

  btn.disabled = false;
  btn.textContent = "Guardar";

  if (!ok) {
    setModalMessage("error", data?.message || "No se pudo guardar la vacante.");
    return;
  }

  setModalMessage("success", "Vacante guardada correctamente.");
  closeModal();

  await renderVacanciesTable();
  await loadVacancyAppsSelect();
}

/* ---------------- STATUS TOGGLE ---------------- */
async function toggleVacancyStatus(id) {
  const vacancy = VACANCIES_CACHE.find((v) => v.id === id);
  if (!vacancy) return;

  const action = vacancy.isActive ? "inactivar" : "activar";
  if (!confirm(`¿Seguro que deseas ${action} esta vacante?`)) return;

  const { ok, data } = await apiRequest(CONFIG.ENDPOINTS.UPDATE_VACANCY_STATUS(id), {
    method: "PATCH",
  });

  if (!ok) {
    setPageMessage("error", data?.message || "No se pudo cambiar el estado.");
    return;
  }

  setPageMessage("success", "Estado actualizado.");
  await renderVacanciesTable();
  await loadVacancyAppsSelect();
}

/* ---------------- DELETE ---------------- */
async function deleteVacancy(id) {
  const vacancy = VACANCIES_CACHE.find((v) => v.id === id);
  const label = vacancy ? `${vacancy.title} - ${vacancy.company}` : "esta vacante";

  if (!confirm(`¿Seguro que deseas eliminar ${label}?`)) return;

  const { ok, data } = await apiRequest(CONFIG.ENDPOINTS.VACANCY_BY_ID(id), {
    method: "DELETE",
  });

  if (!ok) {
    setPageMessage("error", data?.message || "No se pudo eliminar la vacante.");
    return;
  }

  setPageMessage("success", "Vacante eliminada.");
  await renderVacanciesTable();
  await loadVacancyAppsSelect();
}

/* ---------------- APPLICATIONS ---------------- */
async function fetchAllApplications() {
  const { ok, data } = await apiRequest(CONFIG.ENDPOINTS.APPLICATIONS_ALL, { method: "GET" });
  if (!ok) return [];
  return data?.data || [];
}

async function fetchApplicationsByVacancy(vacancyId) {
  const { ok, data } = await apiRequest(CONFIG.ENDPOINTS.APPLICATIONS_BY_VACANCY(vacancyId), { method: "GET" });
  if (!ok) return [];
  return data?.data || [];
}

function applicationsTableTemplate(apps) {
  return `
    <table>
      <thead>
        <tr>
          <th>Usuario</th>
          <th>Email</th>
          <th>Rol</th>
          <th>Vacante</th>
          <th>Empresa</th>
          <th>Fecha</th>
        </tr>
      </thead>
      <tbody>
        ${apps.map((a) => {
          const u = a.user || {};
          const v = a.vacancy || {};
          const date = a.appliedAt ? new Date(a.appliedAt).toLocaleString() : "N/A";

          return `
            <tr>
              <td>${u.name || "N/A"}</td>
              <td>${u.email || "N/A"}</td>
              <td>${u.role || "N/A"}</td>
              <td>${v.title || "N/A"}</td>
              <td>${v.company || "N/A"}</td>
              <td>${date}</td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

function applyAppsSearch(apps) {
  const search = document.getElementById("searchApps").value.trim().toLowerCase();
  if (!search) return apps;

  return apps.filter((a) => {
    const u = a.user || {};
    const v = a.vacancy || {};
    return (
      (u.name || "").toLowerCase().includes(search) ||
      (u.email || "").toLowerCase().includes(search) ||
      (v.title || "").toLowerCase().includes(search) ||
      (v.company || "").toLowerCase().includes(search)
    );
  });
}

async function renderApplications() {
  hide("appsEmpty");
  show("appsLoader");

  const filter = document.getElementById("vacancyAppsFilter").value;
  let apps = [];

  if (filter === "all") {
    apps = await fetchAllApplications();
  } else {
    apps = await fetchApplicationsByVacancy(filter);
  }

  hide("appsLoader");

  const filtered = applyAppsSearch(apps);

  const wrap = document.getElementById("appsTableWrap");
  wrap.innerHTML = "";

  if (!filtered.length) {
    show("appsEmpty");
    return;
  }

  wrap.innerHTML = `<div class="table-wrap">${applicationsTableTemplate(filtered)}</div>`;
}

/* ---------------- VACANCY SELECT (APPS FILTER) ---------------- */
async function loadVacancyAppsSelect() {
  const select = document.getElementById("vacancyAppsFilter");
  const vacancies = await fetchAllVacancies();

  // reset options
  select.innerHTML = `<option value="all">Todas las vacantes</option>`;

  vacancies.forEach((v) => {
    const label = `${v.title} - ${v.company} (${v.isActive ? "Activa" : "Inactiva"})`;
    const opt = document.createElement("option");
    opt.value = v.id;
    opt.textContent = label;
    select.appendChild(opt);
  });
}

/* ---------------- INIT ---------------- */
function initGestorDashboard() {
  const user = getUser();
  document.getElementById("welcomeTitle").textContent = `Hola, ${user?.name || "Gestor"}`;

  // logout
  document.getElementById("logoutBtn").addEventListener("click", logout);

  // tabs
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const view = btn.dataset.view;
      setActiveTab(view);

      if (view === "vacanciesView") await renderVacanciesTable();
      if (view === "appsView") await renderApplications();
      if (view === "userView" && typeof renderUsersTable === "function") {
        await renderUsersTable();
      }
    });
  });

  // filters
  document.getElementById("statusFilter").addEventListener("change", renderVacanciesTable);
  document.getElementById("searchVacancies").addEventListener("input", renderVacanciesTable);

  // modal controls
  document.getElementById("openCreateModalBtn").addEventListener("click", openCreateModal);
  document.getElementById("closeModalBtn").addEventListener("click", closeModal);
  document.getElementById("closeModalBackdrop").addEventListener("click", closeModal);

  // form submit
  document.getElementById("vacancyForm").addEventListener("submit", saveVacancy);

  // apps filter/search
  document.getElementById("vacancyAppsFilter").addEventListener("change", renderApplications);
  document.getElementById("searchApps").addEventListener("input", renderApplications);

  // initial load
  setActiveTab("vacanciesView");
  renderVacanciesTable();
  loadVacancyAppsSelect();
}
