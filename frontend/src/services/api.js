import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 5000,
});

// Intercepteur d’erreurs PRO
api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error("API ERROR:", err?.response?.data || err);
    throw err?.response?.data || err;
  }
);

// ========== PROJECTS ==========
export const getProjects = async () =>
  (await api.get("/projects")).data;

export const getProject = async (id) =>
  (await api.get(`/projects/${id}`)).data;

export const createProject = async (dto) =>
  (await api.post("/projects", dto)).data;

export const updateProject = async (id, dto) =>
  (await api.put(`/projects/${id}`, dto)).data;

export const deleteProject = async (id) =>
  (await api.delete(`/projects/${id}`)).data;

// ========== TASKS ==========
export const createTask = async (dto) =>
  (await api.post("/tasks", dto)).data;

export const updateTask = async (id, dto) =>
  (await api.put(`/tasks/${id}`, dto)).data;

export const deleteTask = async (id) =>
  (await api.delete(`/tasks/${id}`)).data;

// ========== USERS ==========
export const getUsers = async () =>
  (await api.get("/users")).data;

export const getUser = async (id) =>
  (await api.get(`/users/${id}`)).data;

export const createUser = async (dto) =>
  (await api.post("/users", dto)).data;

export const updateUser = async (id, dto) =>
  (await api.put(`/users/${id}`, dto)).data;

export const deleteUser = async (id) =>
  (await api.delete(`/users/${id}`)).data;

// ========== ALERTS ==========
export const getAlerts = async () =>
  (await api.get("/alerts")).data;

export const getRecommend = async (id) =>
  (await api.get(`/projects/${id}/recommend`)).data;

// ========== REPLAN RECOMMENDATIONS ==========
export const getRecommendReplan = async (id) =>
  (await api.get(`/projects/${id}/recommend_replan`)).data.replans || [];
