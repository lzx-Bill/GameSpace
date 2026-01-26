import { useState } from "react";

const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 20;

export const TagInput = ({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) => {
  const [input, setInput] = useState("");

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
          className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm"
          placeholder="添加标签"
        />
        <button type="button" onClick={addTag} className="rounded-lg bg-accent px-4 py-2 text-sm">
          添加
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {value.map((tag) => (
          <button type="button" key={tag} className="rounded-full bg-white/10 px-2 py-1 text-xs" onClick={() => removeTag(tag)}>
            #{tag} ×
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-white/50">最多 {MAX_TAGS} 个标签，每个不超过 {MAX_TAG_LENGTH} 字符。</p>
    </div>
  );
};
