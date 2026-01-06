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

  const user = JSON.parse(localStorage.getItem("auth_user") || "{}");
  const welcome = document.getElementById("welcomeTitle");

  if (welcome) {
    welcome.textContent = `Hola, ${user?.name || "Admin"}`;
  }

  // Importante: este archivo requiere que gestor-dashboard.js exista.
  // Reutilizamos su init:
  initGestorDashboard();
}
