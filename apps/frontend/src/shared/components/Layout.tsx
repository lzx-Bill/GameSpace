import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ParticleBackground } from "./ParticleBackground";

export const Layout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen text-white">
    <ParticleBackground />
    <header className="sticky top-0 z-10 border-b border-white/10 bg-black/40 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="text-xl font-semibold tracking-wide">
          GameSpace
        </Link>
        <nav className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-sm text-white/70 shadow-glow">
          <Link to="/" className="rounded-full px-4 py-1 transition hover:bg-white/10 hover:text-white">项目管理</Link>
          <Link to="/games" className="rounded-full px-4 py-1 transition hover:bg-white/10 hover:text-white">游戏</Link>
          <Link to="/profile" className="rounded-full px-4 py-1 transition hover:bg-white/10 hover:text-white">个人中心</Link>
        </nav>
      </div>
    </header>
    <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
  </div>
);
