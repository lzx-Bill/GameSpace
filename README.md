# GameSpace | 游戏空间

<div align="center">

![GameSpace](https://img.shields.io/badge/GameSpace-v0.1.0-blue.svg)
![Java](https://img.shields.io/badge/Java-17-orange.svg)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.2-green.svg)
![React](https://img.shields.io/badge/React-18.2.0-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4.5-blue.svg)

**A modern web-based game platform with dynamic animations and smooth user experience**  
**现代网页游戏平台，具有动态动画和流畅用户体验**

[English](#english) | [中文](#chinese)

</div>

---

## English

### 🎮 About GameSpace

GameSpace is a web-based gaming platform built with modern technologies. It features a dynamic, animated UI and provides a smooth gaming experience for various browser games.

**Key Features:**
- 🎨 **Dynamic UI**: Powered by Framer Motion, GSAP, and particle effects
- 🎯 **Game Management**: Play and track your game statistics  
- 📱 **Responsive Design**: Works seamlessly across devices
- 🚀 **High Performance**: Optimized with React 18 and Vite
- 🔐 **User Authentication**: Secure JWT-based authentication

### 🛠 Tech Stack

#### Backend
- **Framework**: Spring Boot 3.2.2
- **Language**: Java 17
- **Database**: MongoDB
- **Architecture**: Microservices (API Gateway + Games Service)
- **Authentication**: JWT

#### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion, GSAP, tsParticles, Lottie
- **State Management**: Zustand + React Query

### 🚀 Quick Start

#### Prerequisites
- Java 17+
- Node.js 18+
- MongoDB

#### 1. Clone Repository
```bash
git clone https://github.com/lzx-Bill/GameSpace.git
cd GameSpace
```

#### 2. Start Backend Services
```bash
# Start API Gateway (port 13091)
cd apps/backend/api-gateway
mvn spring-boot:run
```

```bash
# Start Games Service (port 13092) 
cd apps/backend/games
mvn spring-boot:run
```

#### 3. Start Frontend
```bash
cd apps/frontend
npm install
npm run dev
```

#### 4. Access Application
- Frontend: http://localhost:3091
- API Gateway: http://localhost:13091
- Games Service: http://localhost:13092

### 📁 Project Structure

```
GameSpace/
├── apps/
│   ├── backend/           # Java Spring Boot services
│   │   ├── api-gateway/   # Main API gateway
│   │   ├── games/         # Games microservice  
│   │   ├── game-core/     # Shared game logic
│   │   └── shared/        # Common utilities
│   └── frontend/          # React application
│       ├── src/
│       │   ├── features/  # Feature modules
│       │   ├── pages/     # Page components
│       │   ├── shared/    # Shared components
│       │   └── lib/       # Utility libraries
│       └── public/        # Static assets
├── docs/                  # Documentation
└── scripts/              # Development scripts
```

### 🎯 Available Games

Currently supported games:
- 🐍 **Snake Game**: Classic snake game with modern UI

### 🔧 Development

#### Environment Setup
Copy `.env.example` to `.env` in the frontend directory and configure:
```env
# Frontend uses Vite proxy for API routing
# No need to set VITE_API_BASE_URL
```

#### Scripts
- `start-all.ps1`: Start all services
- `stop-all.ps1`: Stop all services  
- `start-backend.ps1`: Start backend only
- `start-frontend.ps1`: Start frontend only

### 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## Chinese

### 🎮 关于 GameSpace

GameSpace 是一个基于现代技术栈构建的网页游戏平台。它具有动态的、动画化的用户界面，为各种浏览器游戏提供流畅的游戏体验。

**核心特性：**
- 🎨 **动态界面**：由 Framer Motion、GSAP 和粒子特效驱动
- 🎯 **游戏管理**：游戏体验和数据统计追踪
- 📱 **响应式设计**：在各种设备上无缝工作
- 🚀 **高性能**：使用 React 18 和 Vite 优化
- 🔐 **用户认证**：基于 JWT 的安全认证

### 🛠 技术栈

#### 后端
- **框架**：Spring Boot 3.2.2
- **语言**：Java 17
- **数据库**：MongoDB
- **架构**：微服务（API 网关 + 游戏服务）
- **认证**：JWT

#### 前端
- **框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式**：Tailwind CSS
- **动画**：Framer Motion、GSAP、tsParticles、Lottie
- **状态管理**：Zustand + React Query

### 🚀 快速开始

#### 环境要求
- Java 17+
- Node.js 18+
- MongoDB

#### 1. 克隆仓库
```bash
git clone https://github.com/lzx-Bill/GameSpace.git
cd GameSpace
```

#### 2. 启动后端服务
```bash
# 启动 API 网关（端口 13091）
cd apps/backend/api-gateway
mvn spring-boot:run
```

```bash
# 启动游戏服务（端口 13092）
cd apps/backend/games
mvn spring-boot:run
```

#### 3. 启动前端
```bash
cd apps/frontend
npm install
npm run dev
```

#### 4. 访问应用
- 前端应用: http://localhost:3091
- API 网关: http://localhost:13091
- 游戏服务: http://localhost:13092

### 🎯 可用游戏

当前支持的游戏：
- 🐍 **贪吃蛇游戏**：具有现代UI的经典贪吃蛇游戏

### 🔧 开发

#### 环境配置
在前端目录复制 `.env.example` 为 `.env` 并配置：
```env
# 前端使用 Vite 代理进行 API 路由
# 无需设置 VITE_API_BASE_URL
```

#### 脚本
- `start-all.ps1`：启动所有服务
- `stop-all.ps1`：停止所有服务
- `start-backend.ps1`：仅启动后端
- `start-frontend.ps1`：仅启动前端

### 📄 许可证

本项目采用 MIT 许可证。详见 [LICENSE](LICENSE) 文件。

### ⭐ 支持项目

如果这个项目对你有帮助，请考虑给它一个星标！

---

<div align="center">

**GameSpace** © 2026 by [lzx-Bill](https://github.com/lzx-Bill)

</div>