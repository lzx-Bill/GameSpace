import axios from "axios";

// 使用相对路径，通过vite代理转发请求到不同后端服务
// /api/games/** -> http://localhost:13092 (games服务)
// /api/** 和 /auth/** -> http://localhost:13091 (api-gateway)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || ""
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("gamespace_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：处理认证错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 如果返回 401 或 403，清除 token 并重定向到登录页
    if (error.response?.status === 401 || error.response?.status === 403) {
      const token = localStorage.getItem("gamespace_token");
      if (token) {
        localStorage.removeItem("gamespace_token");
        // 如果当前不在登录页，则重定向
        if (window.location.pathname !== "/login" && window.location.pathname !== "/register") {
          window.location.href = "/login?expired=true";
        }
      }
    }
    return Promise.reject(error);
  }
);

export { api };
