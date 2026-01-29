import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3091,
    proxy: {
      // 游戏相关API代理到games服务
      "/api/games": {
        target: "http://localhost:13092",
        changeOrigin: true,
        secure: false
      },
      // 其他API代理到api-gateway
      "/api": {
        target: "http://localhost:13091",
        changeOrigin: true,
        secure: false
      },
      // 认证API代理到api-gateway
      "/auth": {
        target: "http://localhost:13091",
        changeOrigin: true,
        secure: false
      }
    }
  }
});
