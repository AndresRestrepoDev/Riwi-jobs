const API_URL = 'http://localhost:3002/api';

// Globals
let vacancies = [];

// Auth Helpers
function getToken() {
    return localStorage.getItem('token');
}

function getUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

function isLoggedIn() {
    return !!getToken();
}

function isGestorOrAdmin() {
    const user = getUser();
    return user && (user.role === 'gestor' || user.role === 'admin');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// UI State Management
function updateAuthUI() {
    const authButtons = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');

    if (isLoggedIn()) {
        if (authButtons) authButtons.classList.add('hidden');
        if (userMenu) {
            userMenu.classList.remove('hidden');
            userName.textContent = getUser().name;
        }
    } else {
        if (authButtons) authButtons.classList.remove('hidden');
        if (userMenu) userMenu.classList.add('hidden');
    }
}

// Logic: Index Page
async function loadVacancies() {
    try {
        const res = await fetch(`${API_URL}/vacancies?limit=100`);
        const response = await res.json();

        if (response.success) {
            const grid = document.getElementById('vacancies-grid');
            if (!grid) return;

            grid.innerHTML = response.data.map(v => `
                <div class="bg-gray-800 rounded-xl border border-gray-700 p-6 hover:border-purple-500 transition-colors shadow-lg hover:shadow-purple-900/10">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h3 class="text-xl font-bold text-white">${v.title}</h3>
                            <p class="text-purple-400 text-sm font-medium">${v.company}</p>
                        </div>
                        <span class="bg-gray-700 text-xs px-2 py-1 rounded text-gray-300 uppercase">${v.modality}</span>
                    </div>
                    <div class="flex items-center gap-2 mb-4 text-sm text-gray-400">
                        <span>📍 ${v.location}</span>
                        <span>💰 ${v.salaryRange}</span>
                    </div>
                    <div class="mb-6">
                         <div class="flex flex-wrap gap-2">
                            ${v.technologies.split(',').map(t => `<span class="bg-gray-700 px-2 py-1 rounded text-xs text-blue-300">${t.trim()}</span>`).join('')}
                         </div>
                    </div>
                    <button onclick="applyToVacancy('${v.id}')" class="w-full bg-white text-gray-900 py-2 rounded-lg font-bold hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        Postularme 🚀
                    </button>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading vacancies', error);
    }
}

async function applyToVacancy(id) {
    if (!isLoggedIn()) {
        showLoginModal();
        return;
    }

    try {
        const res = await fetch(`${API_URL}/applications`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify({ vacancyId: id })
        });
        const data = await res.json();

        if (res.ok) {
            alert('¡Postulación exitosa!');
        } else {
            alert(data.message || 'Error al postularse');
        }
    } catch (error) {
        alert('Error de conexión');
    }
}

// Logic: Dashboard
async function loadDashboardVacancies() {
    try {
        const res = await fetch(`${API_URL}/vacancies?limit=100`); // Assuming this endpoint returns all for now, logic might implement filters for gestor
        const response = await res.json();

        if (response.success) {
            const tbody = document.getElementById('vacancies-table-body');
            if (!tbody) return;

            tbody.innerHTML = response.data.map(v => `
                <tr class="hover:bg-gray-750 transition-colors">
                    <td class="px-6 py-4 font-medium text-white">${v.title}</td>
                    <td class="px-6 py-4 text-gray-400">${v.company}</td>
                    <td class="px-6 py-4 text-gray-400">${v.location}</td>
                    <td class="px-6 py-4 text-gray-400">${v.maxApplicants}</td>
                    <td class="px-6 py-4">
                         <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${v.isActive ? 'bg-green-900 text-green-200' : 'bg-red-900 text-red-200'}">
                            ${v.isActive ? 'Activa' : 'Inactiva'}
                        </span>
                    </td>
                     <td class="px-6 py-4">
                        <button class="text-blue-400 hover:text-white mr-2">Editar</button>
                        <button class="text-red-400 hover:text-white">Cerrar</button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error dashboard vacancies', error);
    }
}

// Modals
function showLoginModal() { document.getElementById('login-modal')?.classList.remove('hidden'); document.getElementById('login-modal')?.classList.add('flex'); }
function showRegisterModal() { document.getElementById('register-modal')?.classList.remove('hidden'); document.getElementById('register-modal')?.classList.add('flex'); }
function showCreateModal() { document.getElementById('create-modal')?.classList.remove('hidden'); document.getElementById('create-modal')?.classList.add('flex'); }
function closeModals() {
    document.querySelectorAll('.fixed').forEach(m => {
        m.classList.add('hidden');
        m.classList.remove('flex');
    });
}

// Auth Forms
document.getElementById('login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (data.success) {
            localStorage.setItem('token', data.data.accessToken);
            localStorage.setItem('user', JSON.stringify(data.data.user));

            closeModals();
            updateAuthUI();

            if (data.data.user.role === 'gestor' || data.data.user.role === 'admin') {
                window.location.href = 'dashboard.html';
            }
        } else {
            alert(data.message || 'Login failed'); // Fallback if interceptor structure is handled differently
        }
    } catch (error) {
        console.error(error);
        alert('Error connecting to server');
    }
});

document.getElementById('register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();

        if (data.success) {
            alert('Registro exitoso. Por favor inicia sesión.');
            closeModals();
            showLoginModal();
        } else {
            alert(data.message || 'Error en registro');
        }

    } catch (error) {
        console.error(error);
        alert('Error');
    }
});

document.getElementById('create-vacancy-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    data.maxApplicants = Number(data.maxApplicants);

    try {
        const res = await fetch(`${API_URL}/vacancies`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getToken()}`
            },
            body: JSON.stringify(data)
        });

        if (res.ok) {
            alert('Vacante creada');
            closeModals();
            loadDashboardVacancies();
        } else {
            const err = await res.json();
            alert(err.message || 'Error');
        }
    } catch (error) {
        console.error(error);
    }
});


// Initialization
document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();
    loadVacancies();
});
