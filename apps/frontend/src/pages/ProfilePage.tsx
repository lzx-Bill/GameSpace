import { motion } from "framer-motion";

import { Layout } from "../shared/components/Layout";

export const ProfilePage = () => (
  <Layout>
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-white/10 bg-white/5 p-8"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">个人中心</h1>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs">占位</span>
      </div>
      <p className="mt-3 text-white/60">这里将展示登录账号信息与个人设置。</p>
      <div className="mt-6 rounded-xl border border-dashed border-white/20 bg-white/5 p-6 text-sm text-white/60">
        账号信息模块稍后接入，用于项目管理的身份展示与权限控制。
      </div>
    </motion.div>
  </Layout>
);
