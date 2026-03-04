import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach the current user ID to every request from localStorage
api.interceptors.request.use((config) => {
  const userId = localStorage.getItem("currentUserId");
  if (userId) {
    config.headers["X-User-Id"] = userId;
  }
  return config;
});

// Directory (public, no auth needed)
export const getUserDirectory = () => api.get("/directory").then((r) => r.data);

// Users
export const getUsers = () => api.get("/users").then((r) => r.data);
export const createUser = (data) =>
  api.post("/users", data).then((r) => r.data);
export const updateUserRole = (id, role) =>
  api.patch(`/users/${id}/role`, { role }).then((r) => r.data);
export const deleteUser = (id) =>
  api.delete(`/users/${id}`).then((r) => r.data);

// Bookings
export const getBookings = () => api.get("/bookings").then((r) => r.data);
export const getGroupedBookings = () =>
  api.get("/bookings/grouped").then((r) => r.data);
export const getBookingSummary = () =>
  api.get("/bookings/summary").then((r) => r.data);
export const createBooking = (data) =>
  api.post("/bookings", data).then((r) => r.data);
export const deleteBooking = (id) =>
  api.delete(`/bookings/${id}`).then((r) => r.data);

export default api;
