const CONFIG = {
  API_BASE_URL: "http://localhost:3002",
  ENDPOINTS: {
    LOGIN: "/api/auth/login",
    REGISTER: "/api/auth/register",

    VACANCIES: "/api/vacancies",
    APPLY: "/api/applications",
    MY_APPLICATIONS: "/api/applications/my-applications",

    VACANCIES_ACTIVE: "/api/vacancies",
    VACANCIES_ALL: "/api/vacancies/all",
    VACANCY_BY_ID: (id) => `/api/vacancies/${id}`,
    CREATE_VACANCY: "/api/vacancies",
    UPDATE_VACANCY: (id) => `/api/vacancies/${id}`,
    UPDATE_VACANCY_STATUS: (id) => `/api/vacancies/${id}/status`,

    APPLY: "/api/applications",
    MY_APPLICATIONS: "/api/applications/my-applications",
    APPLICATIONS_ALL: "/api/applications/all",
    APPLICATIONS_BY_VACANCY: (vacancyId) => `/api/applications/vacancy/${vacancyId}`,
    APPLICATION_BY_ID: (id) => `/api/applications/${id}`,

    USERS: "/api/users",
    USER_BY_ID: (id) => `/api/users/${id}`
  },
};
