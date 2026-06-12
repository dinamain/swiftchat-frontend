import axios from "axios";

const api = axios.create({
baseURL: "https://swiftchat-secure-messaging-platform.onrender.com/api/",
// baseURL:"http://localhost:8000/api/",
});

// attach access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// auto-refresh when access token expires
api.interceptors.response.use(
  (response) => response, // if ok, pass through
  async (error) => {
    const original = error.config;

    // 401 and not already retried
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;

      try {
        const refresh = localStorage.getItem("refresh");

        const res = await axios.post(
          "https://swiftchat-secure-messaging-platform.onrender.com/api/auth/token/refresh/",
          { refresh }
        );

        const newAccess = res.data.access;
        localStorage.setItem("access", newAccess);

        // retry original request with new token
        original.headers.Authorization = `Bearer ${newAccess}`;
        return api(original);

      } catch (refreshError) {
        // refresh also failed — session truly expired, kick to login
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        window.location.href = "/";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;