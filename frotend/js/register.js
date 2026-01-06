function showMessage(type, text) {
  const el = document.getElementById("message");
  el.classList.remove("hidden", "success", "error");
  el.classList.add(type === "success" ? "success" : "error");
  el.textContent = text;
}

function setLoading(isLoading) {
  const btn = document.querySelector("button[type='submit']");
  btn.disabled = isLoading;
  btn.textContent = isLoading ? "Creando cuenta..." : "Registrarme";
}

function initRegister() {
  const form = document.getElementById("registerForm");
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const confirmPasswordInput = document.getElementById("confirmPassword");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();
    const confirmPassword = confirmPasswordInput.value.trim();

    if (!name || !email || !password || !confirmPassword) {
      showMessage("error", "Por favor completa todos los campos.");
      return;
    }

    if (password.length < 6) {
      showMessage("error", "La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("error", "Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    const { ok, status, data } = await apiRequest(CONFIG.ENDPOINTS.REGISTER, {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });

    setLoading(false);

    if (!ok) {
      // Ejemplos típicos:
      // 409 -> email duplicado
      // 400 -> validaciones
      if (status === 409) {
        showMessage("error", "Este correo ya está registrado. Intenta iniciar sesión.");
        return;
      }

      showMessage("error", data?.message || "Error al registrarte. Intenta nuevamente.");
      return;
    }

    showMessage("success", "Registro exitoso. Redirigiendo a login...");

    setTimeout(() => {
      window.location.href = "login.html";
    }, 900);
  });
}
