"use client";

import { Header } from "@/components/Header";
import { HeroTypewriter } from "@/components/HeroTypewriter";
import { ListingGrid } from "@/components/ListingGrid";
import { SearchBar } from "@/components/SearchBar";
import { SidebarCategories } from "@/components/SidebarCategories";
import { useListingContext } from "@/hooks/listing-context";

export default function HomePage() {
  const {
    searchTerm,
    setSearchTerm,
    activeCategory,
    setActiveCategory,
    savedItems,
    toggleSave,
    filteredListings,
  } = useListingContext();

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100">
      <Header />

      <main className="animate-page-enter mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
          <SidebarCategories activeCategory={activeCategory} onSelect={setActiveCategory} />

          <div className="space-y-6">
            <section className="rounded-[32px] border border-white/10 bg-[#0c1120] p-6 shadow-[0_32px_90px_-44px_rgba(0,0,0,0.75)]">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Marketplace</p>
                  <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                    <HeroTypewriter />
                  </h1>
                </div>

                <div className="max-w-xl lg:max-w-none">
                  <SearchBar value={searchTerm} onChange={setSearchTerm} />
                </div>
              </div>
            </section>

            <section className="flex flex-col gap-4 rounded-[32px] border border-white/10 bg-[#0c1120] p-6 shadow-[0_32px_90px_-44px_rgba(0,0,0,0.75)] sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Results</p>
                <p className="mt-2 text-2xl font-semibold text-white">{filteredListings.length} items found</p>
              </div>
              <div className="rounded-3xl bg-white/5 px-4 py-3 text-sm text-slate-300">
                {activeCategory === "All" ? "All categories" : activeCategory}
              </div>
            </section>

            <ListingGrid listings={filteredListings} savedItems={savedItems} onToggleSave={toggleSave} />
          </div>
        </div>
      </main>
    </div>
  );
}
