import axios from "axios";

// 使用相对路径，通过vite代理转发请求到不同后端服务
// /api/games/** -> http://localhost:13092 (games服务)
// /api/** 和 /auth/** -> http://localhost:13091 (api-gateway)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || ""
});

// 解析 JWT 获取 userId
function getUserIdFromToken(token: string): string | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.sub || payload.userId || null;
  } catch {
    return null;
  }
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("gamespace_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    
    // 添加 X-User-Id 头（从 JWT 解析）
    const userId = getUserIdFromToken(token);
    if (userId) {
      config.headers['X-User-Id'] = userId;
    }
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
