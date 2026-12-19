import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 30000,
});

// Attach token on every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("verifid_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  me: () => api.get("/auth/me"),
  updateProfile: (data) => api.patch("/auth/me", data),
  connectWallet: (walletAddress) => api.post("/auth/connect-wallet", { walletAddress }),
};

// ─── Credentials ──────────────────────────────────────────────────────────────
export const credentialsAPI = {
  getAll: () => api.get("/credentials"),
  create: (data) => api.post("/credentials", data),
  getById: (id) => api.get(`/credentials/${id}`),
  update: (id, data) => api.patch(`/credentials/${id}`, data),
  delete: (id) => api.delete(`/credentials/${id}`),
  mint: (id) => api.post(`/credentials/${id}/mint`),
  verify: (id) => api.get(`/credentials/${id}/verify`),
  getQR: (id) => api.get(`/credentials/${id}/qr`),
};

// ─── Public Profile ───────────────────────────────────────────────────────────
export const profileAPI = {
  getProfile: (username) => api.get(`/profile/${username}`),
  verifyAll: (username) => api.get(`/profile/${username}/verify-all`),
  getTrustScore: (username) => api.post(`/profile/${username}/trust-score`),
  verifyCredential: (credentialId) => api.get(`/profile/verify/${credentialId}`),
};

// ─── File upload ──────────────────────────────────────────────────────────────
export const uploadAPI = {
  uploadFile: (formData, onProgress) =>
    api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) => {
        if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
      },
    }),
};
