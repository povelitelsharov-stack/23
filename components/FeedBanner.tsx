import { Card } from "@/components/Card";

export const FeedBanner = () => {
  return (
    <Card className="overflow-hidden bg-gradient-to-br from-violet-500/15 via-slate-900 to-slate-950 p-6 text-white">
      <div className="grid gap-5 md:grid-cols-[1.2fr_0.8fr] md:items-center">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.32em] text-violet-200/70">Marketplace feed</p>
          <h2 className="text-3xl font-semibold leading-tight text-white sm:text-4xl">
            Fresh arrivals across fashion, tech, and home.
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            Browse the latest listings from trusted sellers with fast filtering, polished visuals, and mobile-first speed.
          </p>
        </div>

        <div className="grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Trending</p>
            <p className="mt-2 font-medium text-white">Luxury streetwear</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Hot category</p>
            <p className="mt-2 font-medium text-white">Smart devices</p>
          </div>
        </div>
      </div>
    </Card>
  );
};
