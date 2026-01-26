import { projectCovers } from "../../config/covers";

export const CoverPicker = ({ value, onChange }: { value: string; onChange: (coverId: string) => void }) => (
  <div className="grid grid-cols-3 gap-3">
    {projectCovers.map((cover) => (
      <button
        type="button"
        key={cover.id}
        onClick={() => onChange(cover.id)}
        className={`overflow-hidden rounded-xl border ${value === cover.id ? "border-accent shadow-glow" : "border-white/10"}`}
      >
        <img src={cover.src} alt={cover.id} className="h-20 w-full object-cover" />
      </button>
    ))}
  </div>
);
