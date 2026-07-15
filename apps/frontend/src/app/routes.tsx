import { RouteObject } from "react-router-dom";

import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { ProjectsPage } from "../pages/ProjectsPage";
import { ProjectDetailPage } from "../pages/ProjectDetailPage";
import { ProjectCreatePage } from "../pages/ProjectCreatePage";
import { GamesPage } from "../pages/GamesPage";
import { ProfilePage } from "../pages/ProfilePage";
import { SnakeGamePage } from "../pages/SnakeGamePage";
import { TetrisGame } from "../features/games/tetris";

export const routes: RouteObject[] = [
  { path: "/", element: <ProjectsPage /> },
  { path: "/games", element: <GamesPage /> },
  { path: "/games/snake", element: <SnakeGamePage /> },
  { path: "/games/tetris", element: <TetrisGame /> },
  { path: "/profile", element: <ProfilePage /> },
  { path: "/login", element: <LoginPage /> },
  { path: "/register", element: <RegisterPage /> },
  { path: "/projects/new", element: <ProjectCreatePage /> },
  { path: "/projects/:id", element: <ProjectDetailPage /> }
];
