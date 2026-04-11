const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const token = localStorage.getItem("token");
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = body?.message || body?.error || response.statusText || "Request failed";
    throw new Error(message);
  }

  return body;
}

export async function login(request) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export async function register(request) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(request),
  });
}

export async function getCourses() {
  return apiRequest("/api/courses");
}

export async function createCourse(course) {
  return apiRequest("/api/courses", {
    method: "POST",
    body: JSON.stringify(course),
  });
}

export async function updateCourse(id, course) {
  return apiRequest(`/api/courses/${id}`, {
    method: "PUT",
    body: JSON.stringify(course),
  });
}

export async function deleteCourse(id) {
  return apiRequest(`/api/courses/${id}`, {
    method: "DELETE",
  });
}
