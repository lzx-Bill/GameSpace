import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:13091"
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

export { api };
