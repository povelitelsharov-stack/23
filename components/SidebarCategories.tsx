import { categories } from "@/lib/listing-service";

type SidebarCategoriesProps = {
  activeCategory: string;
  onSelect: (category: string) => void;
};

export const SidebarCategories = ({ activeCategory, onSelect }: SidebarCategoriesProps) => {
  return (
    <aside className="rounded-[32px] border border-white/10 bg-[#0f121c] p-5 shadow-[0_24px_80px_-50px_rgba(15,23,42,0.8)]">
      <h2 className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-400">Categories</h2>
      <div className="mt-5 flex flex-col gap-3">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            className={`rounded-3xl px-4 py-3 text-left text-sm transition duration-200 ${
              activeCategory === category
                ? "bg-violet-500/15 text-white shadow-[0_18px_55px_-40px_rgba(124,58,237,0.7)]"
                : "bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            {category}
          </button>
        ))}
      </div>
    </aside>
  );
};
