import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";

import { api } from "../lib/api";
import { useAuthStore } from "../shared/stores/authStore";
import { Layout } from "../shared/components/Layout";
import { useTranslation } from "../shared/i18n";

export const RegisterPage = () => {
  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);
  const { t } = useTranslation();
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
      setError(err?.response?.data?.message || t("auth.registerFailed"));
    }
  };

  return (
    <Layout>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-md rounded-3xl border border-slate-200 dark:border-white/10 bg-white/90 dark:bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 shadow-xl dark:shadow-2xl transition-colors"
      >
        <h1 className="text-2xl font-black text-slate-900 dark:text-white">{t("auth.registerTitle")}</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-white/60">{t("auth.registerSubtitle")}</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-white/60 mb-1">
              {t("auth.username")}
            </label>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 transition-colors"
              placeholder={t("auth.username")}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-white/60 mb-1">
              {t("auth.password")}
            </label>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              className="w-full rounded-xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 transition-colors"
              placeholder={t("auth.password")}
              required
            />
          </div>
          {error && <div className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</div>}
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 font-bold text-white shadow-lg active:scale-95 transition hover:brightness-105"
          >
            {t("auth.registerButton")}
          </button>
        </form>
        <p className="mt-5 text-sm text-slate-600 dark:text-white/60 text-center">
          {t("auth.hasAccount")}{" "}
          <Link to="/login" className="text-cyan-600 dark:text-cyan-400 font-bold hover:underline">
            {t("auth.goToLogin")}
          </Link>
        </p>
      </motion.div>
    </Layout>
  );
};
