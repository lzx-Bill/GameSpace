import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";

import { api } from "../lib/api";
import { useAuthStore } from "../shared/stores/authStore";
import { Layout } from "../shared/components/Layout";

export const RegisterPage = () => {
  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      const response = await api.post<{ token: string }>("/auth/register", { username, password });
      setToken(response.data.token);
      navigate("/");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Register failed");
    }
  };

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-md rounded-3xl border border-white/10 bg-slate-900/80 backdrop-blur-xl p-5 sm:p-8 shadow-2xl">
        <h1 className="text-2xl font-semibold">注册账号</h1>
        <p className="mt-1 text-sm text-white/60">开启你的 GameSpace 之旅。</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <input
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2"
            placeholder="用户名"
          />
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2"
            placeholder="密码"
          />
          {error && <div className="text-sm text-red-400">{error}</div>}
          <button className="w-full rounded-lg bg-accent py-2 font-semibold">注册</button>
        </form>
        <p className="mt-4 text-sm text-white/60">
          已有账号？<Link to="/login" className="text-accent">去登录</Link>
        </p>
      </motion.div>
    </Layout>
  );
};
