import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("nutrify_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token is rejected, log out and go back to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.data?.message === "Invalid token") {
      localStorage.removeItem("nutrify_token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;