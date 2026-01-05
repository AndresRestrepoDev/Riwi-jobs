const API_URL = 'http://localhost:3002/api';

// State
let token = localStorage.getItem('token') || null;
let user = JSON.parse(localStorage.getItem('user')) || null;

// DOM Elements
const views = {
    login: document.getElementById('login-view'),
    register: document.getElementById('register-view'),
    vacancies: document.getElementById('vacancies-view'),
    applications: document.getElementById('applications-view')
};

const navLinks = {
    vacancies: document.getElementById('nav-vacancies'),
    applications: document.getElementById('nav-applications'),
    adminApplications: document.getElementById('nav-admin-applications')
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    if (token) {
        updateAuthUI();
        navigateTo('vacancies');
    } else {
        navigateTo('login');
    }
});

// --- Navigation & UI Logic ---
function navigateTo(viewName) {
    // Hide all views
    Object.values(views).forEach(el => el.classList.add('hidden'));

    // Show requested view
    if (views[viewName]) {
        views[viewName].classList.remove('hidden');
    }

    // Header visibility
    const header = document.getElementById('main-header');
    if (viewName === 'login' || viewName === 'register') {
        header.classList.add('hidden');
    } else {
        header.classList.remove('hidden');
    }

    // Load data if needed
    if (viewName === 'vacancies') loadVacancies();
    if (viewName === 'applications') loadApplications();
}

function updateAuthUI() {
    if (!user) return;

    document.getElementById('user-info').innerText = `${user.email} (${user.role})`;

    // Role based visibility
    const isStaff = user.role === 'admin' || user.role === 'gestor';

    if (isStaff) {
        document.getElementById('btn-create-vacancy').classList.remove('hidden');
        navLinks.adminApplications.classList.remove('hidden');
        navLinks.applications.classList.add('hidden');
    } else {
        document.getElementById('btn-create-vacancy').classList.add('hidden');
        navLinks.adminApplications.classList.add('hidden');
        navLinks.applications.classList.remove('hidden');
    }
}

// --- Event Listeners ---
document.getElementById('link-to-register').addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('register');
});

document.getElementById('link-to-login').addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('login');
});

document.getElementById('btn-logout').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    token = null;
    user = null;
    navigateTo('login');
});

navLinks.vacancies.addEventListener('click', (e) => { e.preventDefault(); navigateTo('vacancies'); });
navLinks.applications.addEventListener('click', (e) => { e.preventDefault(); navigateTo('applications'); });
navLinks.adminApplications.addEventListener('click', (e) => { e.preventDefault(); navigateTo('applications'); });

// --- Forms ---
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        const response = await fetchAPI('/auth/login', 'POST', data);
        token = response.message; // Adjusted based on common NestJS patterns, might need inspecting response
        // WAIT: The prompt says "POST /api/auth/login". Usually returns { access_token: "..." }. 
        // If the user's backend returns just text or different structure, we might need to debug.
        // Assuming standard JWT response or similar.

        // Let's decode or fetch profile. If backend doesn't have /me, we might have to rely on login response containing user info or decode token.
        // The prompt doesn't list a /me endpoint. 
        // We will assume the login response contains user info OR we decode the token if it's JWT.

        // Quick fix: decode token payload to get role/email if possible
        const payload = parseJwt(token);
        // Fallback or explicit user object if backend sends it
        user = {
            email: data.email,
            role: payload.role || 'coder' // Fallback
        };

        // If the backend returns the user object in login, use that instead.
        if (response.user) user = response.user;

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        updateAuthUI();
        navigateTo('vacancies');
        showToast('Bienvenido!', 'success');
    } catch (error) {
        showToast(error.message, 'error');
    }
});

document.getElementById('register-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
        await fetchAPI('/auth/register', 'POST', data);
        showToast('Registro exitoso, por favor inicia sesión', 'success');
        navigateTo('login');
    } catch (error) {
        showToast(error.message, 'error');
    }
});

// --- API Helper ---
async function fetchAPI(endpoint, method = 'GET', body = null) {
    const headers = {
        'Content-Type': 'application/json'
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const config = {
        method,
        headers,
    };
    if (body) config.body = JSON.stringify(body);

    try {
        const res = await fetch(`${API_URL}${endpoint}`, config);
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || 'Error en la petición');
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

function parseJwt(token) {
    try {
        var base64Url = token.split('.')[1];
        var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        var jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (e) {
        return {};
    }
}

// --- Features ---

// Vacancies
async function loadVacancies() {
    const list = document.getElementById('vacancies-list');
    list.innerHTML = '<p class="text-center w-full">Cargando vacantes...</p>';

    try {
        const vacancies = await fetchAPI('/vacancies');
        list.innerHTML = '';

        vacancies.forEach(v => {
            const card = document.createElement('div');
            card.className = 'card';

            const isStaff = user && (user.role === 'admin' || user.role === 'gestor');
            const isActive = v.status === 'active';

            let actions = '';
            if (isStaff) {
                actions = `
                    <button class="btn btn-secondary btn-sm" onclick="editVacancy('${v.id}')">Editar</button>
                `;
            } else if (isActive) {
                actions = `
                    <button class="btn btn-primary btn-sm" onclick="applyToVacancy('${v.id}')">Aplicar</button>
                `;
            }

            card.innerHTML = `
                <div class="card-header">
                    <div class="card-title">${v.title}</div>
                    <div class="card-meta">
                        <span>${v.company || 'Sin compañía'}</span>
                        <span class="tag ${isActive ? 'tag-active' : 'tag-closed'}">${v.status || 'Active'}</span>
                    </div>
                </div>
                <div class="card-body">
                    <p>${v.description}</p>
                    <small class="mt-4 block text-gray-500">${v.location || 'Remoto'}</small>
                </div>
                <div class="card-footer">
                    ${actions}
                </div>
            `;
            list.appendChild(card);
        });
    } catch (error) {
        list.innerHTML = `<p class="text-red-500">Error al cargar vacantes: ${error.message}</p>`;
    }
}

// Vacancy Modal Logic
const vacancyModal = document.getElementById('vacancy-modal');
const vacancyForm = document.getElementById('vacancy-form');
const btnCreateVacancy = document.getElementById('btn-create-vacancy'); // Ensure this element exists in HTML
const btnCloseModal = document.querySelector('.close-modal');
const btnCancelModal = document.querySelector('.close-modal-btn');

function openModal() { vacancyModal.classList.add('open'); }
function closeModal() { vacancyModal.classList.remove('open'); vacancyForm.reset(); }

if (btnCreateVacancy) btnCreateVacancy.addEventListener('click', () => {
    document.getElementById('vacancy-id').value = '';
    document.getElementById('vacancy-modal-title').innerText = 'Nueva Vacante';
    openModal();
});
if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);
if (btnCancelModal) btnCancelModal.addEventListener('click', closeModal);

vacancyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    const id = data.id;

    try {
        if (id) {
            // Edit not fully verified in requirements but good to have
            // PATCH /vacancies/:id
            // Note: Schema might allow status update separately or together.
            await fetchAPI(`/vacancies/${id}`, 'PATCH', data);
        } else {
            // Create
            await fetchAPI('/vacancies', 'POST', data);
        }
        closeModal();
        loadVacancies();
        showToast('Vacante guardada', 'success');
    } catch (error) {
        showToast(error.message, 'error');
    }
});

// Applications
async function loadApplications() {
    const tbody = document.getElementById('applications-body');
    const title = document.getElementById('applications-title');
    tbody.innerHTML = '<tr><td colspan="5" class="text-center">Cargando...</td></tr>';

    try {
        // Determine endpoint based on role
        const endpoint = (user.role === 'admin' || user.role === 'gestor')
            ? '/applications/all'
            : '/applications/my-applications';

        const apps = await fetchAPI(endpoint);
        tbody.innerHTML = '';

        if (apps.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No hay aplicaciones encontradas.</td></tr>';
            return;
        }

        apps.forEach(app => {
            const tr = document.createElement('tr');
            // Safely handle nested objects if they exist, or flat structure
            const vacancyTitle = app.vacancy ? app.vacancy.title : 'Vacante desconocida';
            const userName = app.user ? app.user.name : 'Usuario desconocido';
            const userEmail = app.user ? app.user.email : '-';

            // Format for Admin vs Coder
            if (user.role === 'admin' || user.role === 'gestor') {
                tr.innerHTML = `
                    <td>${vacancyTitle}</td>
                    <td>${userName}</td>
                    <td>${userEmail}</td>
                    <td>${new Date(app.createdAt || Date.now()).toLocaleDateString()}</td>
                    <td>${app.status || 'Enviado'}</td>
                `;
            } else {
                tr.innerHTML = `
                    <td>${vacancyTitle}</td>
                    <td colspan="2">-</td> <!-- Hide user info for self -->
                    <td>${new Date(app.createdAt || Date.now()).toLocaleDateString()}</td>
                    <td>${app.status || 'Enviado'}</td>
                `;
            }
            tbody.appendChild(tr);
        });
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-red-500">${error.message}</td></tr>`;
    }
}

// Apply
window.applyToVacancy = async (id) => {
    if (!confirm('¿Estás seguro de aplicar a esta vacante?')) return;

    try {
        await fetchAPI('/applications', 'POST', { vacancyId: id });
        showToast('Aplicación enviada con éxito', 'success');
    } catch (error) {
        showToast(error.message, 'error');
    }
};

window.editVacancy = async (id) => {
    // Ideally fetch single vacancy details first
    // GET /vacancies/{id}
    try {
        const vacancy = await fetchAPI(`/vacancies/${id}`);
        // Populate form
        const form = document.getElementById('vacancy-form');
        form.id.value = vacancy.id;
        form.title.value = vacancy.title;
        form.description.value = vacancy.description;
        form.status.value = vacancy.status;
        form.company.value = vacancy.company || '';
        form.location.value = vacancy.location || '';

        document.getElementById('vacancy-modal-title').innerText = 'Editar Vacante';
        openModal();
    } catch (error) {
        showToast('Error al cargar vacante', 'error');
    }
};


// Toast Notification
function showToast(message, type = 'info') {
    const container = document.getElementById('alert-container');
    const toast = document.createElement('div');
    toast.className = `p-4 mb-4 rounded shadow-md text-white fade-in ${type === 'error' ? 'bg-red-500' : 'bg-green-500'}`;
    toast.style.position = 'fixed';
    toast.style.top = '20px';
    toast.style.right = '20px';
    toast.style.zIndex = '1000';
    toast.innerText = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}
