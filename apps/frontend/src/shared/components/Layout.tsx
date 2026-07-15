import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ParticleBackground } from "./ParticleBackground";

export const Layout = ({ children }: { children: ReactNode }) => (
  <div className="min-h-screen text-white">
    <ParticleBackground />
    <header className="sticky top-0 z-10 border-b border-white/10 bg-black/40 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-black tracking-wide">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 text-slate-950">G</span>
          GameSpace
        </Link>
        <nav className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/70 shadow-glow sm:text-sm">
          <Link to="/" className="rounded-full px-3 py-1 transition hover:bg-white/10 hover:text-white sm:px-4">游戏大厅</Link>
          <Link to="/projects" className="hidden rounded-full px-4 py-1 transition hover:bg-white/10 hover:text-white sm:block">项目</Link>
          <Link to="/profile" className="rounded-full px-3 py-1 transition hover:bg-white/10 hover:text-white sm:px-4">个人中心</Link>
        </nav>
      </div>
    </header>
    <main className="mx-auto w-full max-w-6xl px-6 py-8">{children}</main>
  </div>
);
