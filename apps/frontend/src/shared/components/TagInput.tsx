import { useState } from "react";
import { useTranslation } from "../i18n";

const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 20;

export const TagInput = ({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) => {
  const [input, setInput] = useState("");
  const { t } = useTranslation();

  const addTag = () => {
    const trimmed = input.trim().toLowerCase();
    if (!trimmed || trimmed.length > MAX_TAG_LENGTH) {
      return;
    }
    if (value.includes(trimmed) || value.length >= MAX_TAGS) {
      return;
    }
    onChange([...value, trimmed]);
    setInput("");
  };

  const removeTag = (tag: string) => {
    onChange(value.filter((t) => t !== tag));
  };

  return (
    <div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addTag();
            }
          }}
          className="flex-1 rounded-xl border border-slate-300 dark:border-white/10 bg-white dark:bg-white/5 text-slate-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
          placeholder={t("projects.tagInputPlaceholder")}
        />
        <button
          type="button"
          onClick={addTag}
          className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-bold text-white shadow-md active:scale-95 transition"
        >
          {t("projects.tagInputAdd")}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {value.map((tag) => (
          <button
            type="button"
            key={tag}
            className="rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-800 dark:text-white/80 px-2.5 py-1 text-xs font-semibold transition"
            onClick={() => removeTag(tag)}
          >
            #{tag} ×
          </button>
        ))}
      </div>
    </div>
  );
};
