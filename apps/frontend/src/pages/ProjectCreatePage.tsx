import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import { Layout } from "../shared/components/Layout";
import { TagInput } from "../shared/components/TagInput";
import { useCreateProject } from "../features/projects/hooks";
import { ProjectStatus } from "../features/projects/types";

export const ProjectCreatePage = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("PLANNING");
  const [tags, setTags] = useState<string[]>([]);
  const defaultCoverId = "cover-1";

  const { mutateAsync, isPending } = useCreateProject();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    await mutateAsync({ name, description, status, coverId: defaultCoverId, tags });
    navigate("/projects");
  };

  return (
    <Layout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-white/10 bg-white/5 p-8">
        <h1 className="text-2xl font-semibold">新建 Plan</h1>
        <form onSubmit={submit} className="mt-6 grid gap-6">
          <div className="space-y-4">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2"
              placeholder="游戏名称"
              required
              maxLength={50}
            />
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2"
              placeholder="游戏简介"
              maxLength={200}
            />
            <div className="flex items-center gap-3">
              <label className="text-sm text-white/60">状态</label>
              <select value={status} onChange={(event) => setStatus(event.target.value as ProjectStatus)} className="rounded-lg border border-white/10 bg-slate-900 text-white px-3 py-2">
                <option value="PLANNING">规划中</option>
                <option value="IN_PROGRESS">进行中</option>
                <option value="COMPLETED">已完成</option>
              </select>
            </div>
            <TagInput value={tags} onChange={setTags} />
          </div>
          <div className="flex justify-end">
            <button disabled={isPending} className="rounded-lg bg-accent px-6 py-2">创建 Plan</button>
          </div>
        </form>
      </motion.div>
    </Layout>
  );
};
