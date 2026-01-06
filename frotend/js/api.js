function getToken() {
  return localStorage.getItem("auth_token");
}

async function apiRequest(path, options = {}) {
  const url = `${CONFIG.API_BASE_URL}${path}`;
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  // JWT si existe
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const finalOptions = {
    ...options,
    headers,
  };

  const response = await fetch(url, finalOptions);

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (response.status === 401) {
    // token inválido o expirado
    localStorage.clear();
  }

  return { ok: response.ok, status: response.status, data };
}
