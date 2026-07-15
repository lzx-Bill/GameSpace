import { lazy, Suspense } from "react";
import { RouteObject } from "react-router-dom";

import { GamesPage } from "../pages/GamesPage";
const LoginPage = lazy(() => import("../pages/LoginPage").then(module => ({ default: module.LoginPage })));
const RegisterPage = lazy(() => import("../pages/RegisterPage").then(module => ({ default: module.RegisterPage })));
const ProjectsPage = lazy(() => import("../pages/ProjectsPage").then(module => ({ default: module.ProjectsPage })));
const ProjectDetailPage = lazy(() => import("../pages/ProjectDetailPage").then(module => ({ default: module.ProjectDetailPage })));
const ProjectCreatePage = lazy(() => import("../pages/ProjectCreatePage").then(module => ({ default: module.ProjectCreatePage })));
const ProfilePage = lazy(() => import("../pages/ProfilePage").then(module => ({ default: module.ProfilePage })));
const SnakeGamePage = lazy(() => import("../pages/SnakeGamePage").then(module => ({ default: module.SnakeGamePage })));
const TetrisGame = lazy(() => import("../features/games/tetris").then(module => ({ default: module.TetrisGame })));

const routeFallback = <div className="grid min-h-screen place-items-center bg-slate-950 text-cyan-300">正在加载…</div>;

export const routes: RouteObject[] = [
  { path: "/", element: <GamesPage /> },
  { path: "/games", element: <GamesPage /> },
  { path: "/games/snake", element: <Suspense fallback={routeFallback}><SnakeGamePage /></Suspense> },
  { path: "/games/tetris", element: <Suspense fallback={routeFallback}><TetrisGame /></Suspense> },
  { path: "/profile", element: <Suspense fallback={routeFallback}><ProfilePage /></Suspense> },
  { path: "/login", element: <Suspense fallback={routeFallback}><LoginPage /></Suspense> },
  { path: "/register", element: <Suspense fallback={routeFallback}><RegisterPage /></Suspense> },
  { path: "/projects", element: <Suspense fallback={routeFallback}><ProjectsPage /></Suspense> },
  { path: "/projects/new", element: <Suspense fallback={routeFallback}><ProjectCreatePage /></Suspense> },
  { path: "/projects/:id", element: <Suspense fallback={routeFallback}><ProjectDetailPage /></Suspense> }
];
