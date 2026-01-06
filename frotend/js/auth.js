function saveSession({ token, user }) {
  localStorage.setItem("auth_token", token);
  localStorage.setItem("auth_user", JSON.stringify(user));
  localStorage.setItem("auth_role", user.role);
}

function normalizeRole(role) {
  return (role || "").trim().toLowerCase();
}

function redirectByRole(role) {
  const r = normalizeRole(role);

  if (r === "admin") {
    window.location.href = "dashboard-admin.html";
    return;
  }

  if (r === "gestor") {
    window.location.href = "dashboard-gestor.html";
    return;
  }

  // default coder
  window.location.href = "dashboard-coder.html";
}

function redirectIfAuthenticated() {
  const token = localStorage.getItem("auth_token");
  const role = localStorage.getItem("auth_role");

  if (token && role) {
    redirectByRole(role);
  }
}

function showMessage(type, text) {
  const el = document.getElementById("message");
  el.classList.remove("hidden", "success", "error");
  el.classList.add(type === "success" ? "success" : "error");
  el.textContent = text;
}

function setLoading(isLoading) {
  const btn = document.querySelector("button[type='submit']");
  btn.disabled = isLoading;
  btn.textContent = isLoading ? "Ingresando..." : "Iniciar sesión";
}

function initLogin() {
  const form = document.getElementById("loginForm");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    if (!email || !password) {
      showMessage("error", "Por favor completa todos los campos.");
      return;
    }

    setLoading(true);

    const { ok, status, data } = await apiRequest(CONFIG.ENDPOINTS.LOGIN, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    setLoading(false);

    if (!ok) {
      if (status === 401) {
        showMessage("error", "Credenciales inválidas. Verifica tu correo y contraseña.");
        return;
      }

      // tu API devuelve message en la raíz
      showMessage("error", data?.message || "Error al iniciar sesión. Intenta nuevamente.");
      return;
    }

    /**
     * RESPUESTA REAL:
     * {
     *  success: true,
     *  data: { accessToken, user },
     *  message: "Operación exitosa"
     * }
     */
    const token = data?.data?.accessToken;
    const user = data?.data?.user;

    if (!token || !user) {
      showMessage("error", "Respuesta inesperada del servidor. Revisa el formato de respuesta.");
      return;
    }

    saveSession({ token, user });

    showMessage("success", "Ingreso exitoso. Redirigiendo...");

    setTimeout(() => {
      redirectByRole(user.role);
    }, 700);
  });
}

function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}
