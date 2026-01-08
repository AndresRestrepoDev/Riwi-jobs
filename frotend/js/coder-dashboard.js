function guardCoder() {
  const token = localStorage.getItem("auth_token");
  const role = (localStorage.getItem("auth_role") || "").toLowerCase();

  if (!token) {
    window.location.href = "login.html";
    return;
  }
  if (role !== "coder") {
    // Si se logueó como admin o gestor y entró aquí manualmente:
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

  setTimeout(() => {
    el.classList.add("hidden");
  }, 3500);
}

function show(elId) {
  document.getElementById(elId).classList.remove("hidden");
}
function hide(elId) {
  document.getElementById(elId).classList.add("hidden");
}

function setActiveTab(viewId) {
  // views
  const views = ["vacanciesView", "myAppsView"];
  views.forEach((id) => {
    const el = document.getElementById(id);
    if (id === viewId) el.classList.remove("hidden");
    else el.classList.add("hidden");
  });

  // buttons
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewId);
  });
}

function vacancyCardTemplate(v, alreadyApplied) {
  const modality = v.modality ? v.modality : "N/A";
  const seniority = v.seniority ? v.seniority : "N/A";
  const company = v.company ? v.company : "Empresa";
  const title = v.title ? v.title : "Vacante";
  const location = v.location ? v.location : "Ubicación no definida";
  const id = v.id;

  const disabled = alreadyApplied ? "disabled" : "";
  const btnLabel = alreadyApplied ? "Ya postulado" : "Postularme";

  return `
    <article class="card vacancy-card">
      <h3>${title}</h3>
      <p class="section-subtitle" style="margin: 6px 0 0;">${company} • ${location}</p>

      <div class="vacancy-meta">
        <span class="tag">${modality}</span>
        <span class="tag">${seniority}</span>
        ${v.salaryRange ? `<span class="tag">${v.salaryRange}</span>` : ""}
      </div>

      ${v.description ? `<p class="section-subtitle" style="margin-top: 10px;">${v.description}</p>` : ""}

      <div class="card-actions">
        <button class="btn btn-primary apply-btn" data-id="${id}" ${disabled}>
          ${btnLabel}
        </button>
      </div>
    </article>
  `;
}

function applicationsTableTemplate(apps) {
  return `
    <table>
      <thead>
        <tr>
          <th>Vacante</th>
          <th>Empresa</th>
          <th>Modalidad</th>
          <th>Seniority</th>
          <th>Fecha de postulación</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        ${apps.map((a) => {
          const v = a.vacancy || {};
          const date = a.appliedAt ? new Date(a.appliedAt).toLocaleString() : "N/A";

          return `
            <tr>
              <td>${v.title || "N/A"}</td>
              <td>${v.company || "N/A"}</td>
              <td>${v.modality || "N/A"}</td>
              <td>${v.seniority || "N/A"}</td>
              <td>${date}</td>
              <td>
                <button class="btn btn-outline btn-sm withdraw-btn" data-id="${a.id}">
                  Despostularme
                </button>
              </td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

/** Carga mis aplicaciones (para saber qué vacantes ya están aplicadas) */
async function fetchMyApplications() {
  const { ok, data } = await apiRequest(CONFIG.ENDPOINTS.MY_APPLICATIONS, {
    method: "GET",
  });

  if (!ok) return [];
  // tu API probablemente devuelve { success, data: [...] }
  return data?.data || [];
}

/** Carga vacantes activas */
async function fetchVacancies() {
  const { ok, data } = await apiRequest(CONFIG.ENDPOINTS.VACANCIES, {
    method: "GET",
  });

  if (!ok) return [];
  // tu API probablemente devuelve { success, data: [...] }
  return data?.data || [];
}

/** Render vacantes con estado de ya aplicado */
async function renderVacancies() {
  hide("vacanciesEmpty");
  show("vacanciesLoader");

  const [vacancies, myApps] = await Promise.all([
    fetchVacancies(),
    fetchMyApplications(),
  ]);

  hide("vacanciesLoader");

  const myVacancyIds = new Set(
    myApps.map((a) => a.vacancyId || a.vacancy?.id).filter(Boolean)
  );

  const list = document.getElementById("vacanciesList");
  list.innerHTML = "";

  if (!vacancies.length) {
    show("vacanciesEmpty");
    return;
  }

  // filtro por búsqueda
  const searchValue = document.getElementById("searchVacancies").value.trim().toLowerCase();
  const filtered = vacancies.filter((v) => {
    const t = (v.title || "").toLowerCase();
    const c = (v.company || "").toLowerCase();
    return t.includes(searchValue) || c.includes(searchValue);
  });

  if (!filtered.length) {
    list.innerHTML = "";
    show("vacanciesEmpty");
    document.getElementById("vacanciesEmpty").textContent =
      "No hay vacantes que coincidan con tu búsqueda.";
    return;
  }

  list.innerHTML = filtered
    .map((v) => vacancyCardTemplate(v, myVacancyIds.has(v.id)))
    .join("");

  // listeners apply
  document.querySelectorAll(".apply-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const vacancyId = btn.dataset.id;
      await applyToVacancy(vacancyId);
    });
  });
}

/** Render mis postulaciones */
async function renderMyApplications() {
  hide("appsEmpty");
  show("appsLoader");

  const apps = await fetchMyApplications();

  hide("appsLoader");

  const container = document.getElementById("appsList");
  container.innerHTML = "";

  if (!apps.length) {
    show("appsEmpty");
    return;
  }

  container.innerHTML = applicationsTableTemplate(apps);

  document.querySelectorAll(".withdraw-btn").forEach((btn) => {
    btn.addEventListener("click", () => withdrawApplication(btn.dataset.id));
  });
}

async function applyToVacancy(vacancyId) {
  const btn = document.querySelector(`.apply-btn[data-id="${vacancyId}"]`);
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Postulando...";
  }

  const { ok, status, data } = await apiRequest(CONFIG.ENDPOINTS.APPLY, {
    method: "POST",
    body: JSON.stringify({vacancyId}),
  });

  if (!ok) {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Postularme";
    }

    // Mensajes típicos de backend
    if (status === 409) {
      setPageMessage("error", "Ya estás postulado a esta vacante.");
      return;
    }
    if (status === 400) {
      setPageMessage("error", data?.message || "No puedes postularte a esta vacante.");
      return;
    }
    if (status === 403) {
      setPageMessage("error", "No tienes permisos para postularte.");
      return;
    }

    setPageMessage("error", data?.message || "Error al postularte. Intenta de nuevo.");
    return;
  }

  setPageMessage("success", "Postulación registrada correctamente.");

  // refrescar ambas vistas
  await renderMyApplications();
  await renderVacancies();
}

async function withdrawApplication(applicationId) {
  if (!confirm("¿Seguro que deseas despostularte de esta vacante?")) return;

  const { ok, data } = await apiRequest(CONFIG.ENDPOINTS.APPLICATION_BY_ID(applicationId), {
    method: "DELETE",
  });

  if (!ok) {
    setPageMessage("error", data?.message || "No se pudo eliminar la postulación.");
    return;
  }

  setPageMessage("success", "Postulación eliminada.");
  await renderMyApplications();
  await renderVacancies();
}

function initCoderDashboard() {
  const user = getUser();
  const name = user?.name ? user.name : "Coder";
  document.getElementById("welcomeTitle").textContent = `Hola, ${name}`;

  // Logout
  document.getElementById("logoutBtn").addEventListener("click", logout);

  // Tabs
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const view = btn.dataset.view;
      setActiveTab(view);

      if (view === "vacanciesView") await renderVacancies();
      if (view === "myAppsView") await renderMyApplications();
    });
  });

  // búsqueda
  document.getElementById("searchVacancies").addEventListener("input", () => {
    renderVacancies();
  });

  // carga inicial
  setActiveTab("vacanciesView");
  renderVacancies();
  renderMyApplications(); // precarga para comparar “ya postulado”
}
