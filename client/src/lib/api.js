const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

let csrfToken;

async function request(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = new Headers(options.headers || {});
  const unsafe = ["POST", "PUT", "PATCH", "DELETE"].includes(method);

  if (unsafe) {
    csrfToken = csrfToken || (await fetchCsrfToken());
    headers.set("X-CSRF-Token", csrfToken);
  }
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    method,
    headers,
    credentials: "include",
  });
  if (response.status === 204) {
    return null;
  }
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401) {
      csrfToken = undefined;
    }
    throw new Error(result.error || "Request failed");
  }
  return result;
}

async function fetchCsrfToken() {
  const response = await fetch(`${apiBaseUrl}/auth/csrf`, {
    credentials: "include",
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || "Unable to initialize secure session");
  }
  return result.csrfToken;
}

export const api = {
  register: (credentials) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),
  login: (credentials) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),
  logout: () => request("/auth/logout", { method: "POST" }),
  currentUser: () => request("/auth/me"),
  dashboard: () => request("/dashboard"),
  listApplications: (filters = {}) => {
    const query = new URLSearchParams();
    if (filters.search) query.set("search", filters.search);
    if (filters.status) query.set("status", filters.status);
    const suffix = query.size ? `?${query.toString()}` : "";
    return request(`/applications${suffix}`);
  },
  createApplication: (application) =>
    request("/applications", { method: "POST", body: JSON.stringify(application) }),
  updateApplication: (id, changes) =>
    request(`/applications/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    }),
  deleteApplication: (id) =>
    request(`/applications/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
