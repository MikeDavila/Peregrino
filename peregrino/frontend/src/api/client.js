import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const client = axios.create({ baseURL: API_URL });

function getTokens() {
  return {
    access: localStorage.getItem("peregrino_access"),
    refresh: localStorage.getItem("peregrino_refresh"),
  };
}

export function setTokens({ access, refresh }) {
  if (access) localStorage.setItem("peregrino_access", access);
  if (refresh) localStorage.setItem("peregrino_refresh", refresh);
}

export function clearTokens() {
  localStorage.removeItem("peregrino_access");
  localStorage.removeItem("peregrino_refresh");
  localStorage.removeItem("peregrino_rol");
  localStorage.removeItem("peregrino_nombre");
}

client.interceptors.request.use((config) => {
  const { access } = getTokens();
  if (access) config.headers.Authorization = `Bearer ${access}`;
  return config;
});

// Refresca el access token automáticamente cuando expira (sección 10.3:
// tokens JWT de corta duración con renovación automática).
let refreshing = null;

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const { refresh } = getTokens();
    if (error.response?.status === 401 && refresh && !original._retry) {
      original._retry = true;
      try {
        if (!refreshing) {
          refreshing = axios
            .post(`${API_URL}/auth/login/refresh/`, { refresh })
            .then((r) => {
              setTokens({ access: r.data.access });
              return r.data.access;
            })
            .finally(() => {
              refreshing = null;
            });
        }
        const newAccess = await refreshing;
        original.headers.Authorization = `Bearer ${newAccess}`;
        return client(original);
      } catch {
        clearTokens();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default client;
