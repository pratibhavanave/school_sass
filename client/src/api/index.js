import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000/api",
});

// Attach token on every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user"); // ✅ clear user as well
  window.location.href = "/login";
}


export function getAnnouncements() {
  return api.get("/announcements");
}

export function createAnnouncement(data) {
  return api.post("/announcements", data);
}

export function deleteAnnouncement(id) {
  return api.delete(`/announcements/${id}`);
}


export function getAssignments(params) {
  return api.get("/assignments", { params });
}

export function createAssignment(data) {
  return api.post("/assignments", data);
}

export function deleteAssignment(id) {
  return api.delete(`/assignments/${id}`);
}

export function getFees(params) {
  return api.get("/fees", { params });
}

export function saveFee(data) {
  return api.post("/fees", data);
}

export function updateFee(id, data) {
  return api.patch(`/fees/${id}`, data);
}

export function getMyFees() {
  return api.get("/fees/my");
}

export function getTimetable(params) {
  return api.get("/timetable", { params });
}

export function createTimetableEntry(data) {
  return api.post("/timetable", data);
}

export function deleteTimetableEntry(id) {
  return api.delete(`/timetable/${id}`);
}

// Leave requests
export function getMyLeaves() {
  return api.get("/leaves/my");
}

export function createMyLeave(data) {
  return api.post("/leaves/my", data);
}

export function getLeaves(params) {
  return api.get("/leaves", { params });
}

export function updateLeaveStatus(id, status) {
  return api.patch(`/leaves/${id}/status`, { status });
}


export default api;
