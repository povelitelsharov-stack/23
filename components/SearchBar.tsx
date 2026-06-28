import { useState, useMemo } from "react";
import { useListingContext } from "@/hooks/listing-context";
import { categories, categoryTree } from "@/lib/listing-service";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
};

export const SearchBar = ({ value, onChange }: SearchBarProps) => {
  const [open, setOpen] = useState(false);
  const {
    priceMin,
    priceMax,
    setPriceMin,
    setPriceMax,
    locationFilter,
    setLocationFilter,
    conditionFilter,
    setConditionFilter,
    uploadTimeFilter,
    setUploadTimeFilter,
    activeCategory,
    setActiveCategory,
    subcategoryFilter,
    setSubcategoryFilter,
  } = useListingContext();

  const subcategories = useMemo(() => categoryTree[activeCategory] ?? [], [activeCategory]);

  return (
    <div className="rounded-[28px] border border-white/10 bg-[#0e121c] px-4 py-3 shadow-[0_24px_70px_-44px_rgba(15,23,42,0.75)]">
      <label className="sr-only" htmlFor="home-search">
        Search listings
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400">🔎</span>
        <input
          id="home-search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search items, designers, and locations"
          className="w-full rounded-[24px] border border-transparent bg-[#0a0c14] py-4 pl-12 pr-4 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition duration-200 focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
        />
        <button
          type="button"
          onClick={() => setOpen((s) => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-transparent px-3 py-2 text-sm text-slate-300 hover:bg-white/5"
        >
          Filters
        </button>
      </div>

      <div className={`mt-3 overflow-hidden transition-all duration-300 ${open ? "max-h-96" : "max-h-0"}`}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Category</label>
            <select
              value={activeCategory}
              onChange={(e) => {
                setActiveCategory(e.target.value);
                setSubcategoryFilter("");
              }}
              className="w-full rounded-md bg-[#07080d] border border-white/8 px-2 py-2 text-sm text-slate-100"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Subcategory</label>
            <select
              value={subcategoryFilter}
              onChange={(e) => setSubcategoryFilter(e.target.value)}
              disabled={subcategories.length === 0}
              className="w-full rounded-md bg-[#07080d] border border-white/8 px-2 py-2 text-sm text-slate-100"
            >
              <option value="">Any</option>
              {subcategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Min price</label>
            <input
              type="number"
              value={priceMin ?? ""}
              onChange={(e) => setPriceMin(e.target.value === "" ? null : Number(e.target.value))}
              className="w-full rounded-md bg-[#07080d] border border-white/8 px-2 py-2 text-sm text-slate-100"
              placeholder="0"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Max price</label>
            <input
              type="number"
              value={priceMax ?? ""}
              onChange={(e) => setPriceMax(e.target.value === "" ? null : Number(e.target.value))}
              className="w-full rounded-md bg-[#07080d] border border-white/8 px-2 py-2 text-sm text-slate-100"
              placeholder="Any"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Location</label>
            <input
              type="text"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full rounded-md bg-[#07080d] border border-white/8 px-2 py-2 text-sm text-slate-100"
              placeholder="City or region"
            />
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Condition</label>
            <select
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value as any)}
              className="w-full rounded-md bg-[#07080d] border border-white/8 px-2 py-2 text-sm text-slate-100"
            >
              <option value="any">Any</option>
              <option value="new">New</option>
              <option value="like_new">Like new</option>
              <option value="used">Used</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400">Uploaded</label>
            <select
              value={uploadTimeFilter}
              onChange={(e) => setUploadTimeFilter(e.target.value as any)}
              className="w-full rounded-md bg-[#07080d] border border-white/8 px-2 py-2 text-sm text-slate-100"
            >
              <option value="any">Any time</option>
              <option value="24h">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
