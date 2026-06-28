import Image from "next/image";
import Link from "next/link";
import type { Listing } from "@/types/listing";

type ListingCardProps = {
  listing: Listing;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
};

export const ListingCard = ({ listing, isSaved, onToggleSave }: ListingCardProps) => {
  const isSavedState = false;

  return (
    <article className="group overflow-hidden rounded-[32px] border border-white/10 bg-[#0e121c] shadow-[0_26px_90px_-44px_rgba(0,0,0,0.75)] transition duration-300 hover:-translate-y-1 hover:border-white/15">
      <div className="relative overflow-hidden">
        <Link href={`/listing/${listing.id}`}>
          <div className="relative h-[260px] w-full overflow-hidden transition duration-500 group-hover:scale-105">
            <Image
              src={listing.images[0]}
              alt={listing.title}
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        </Link>
        <button
          type="button"
          onClick={() => onToggleSave(listing.id)}
          className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/40 text-lg text-white/90 transition duration-200 hover:bg-white/10"
          aria-label={isSavedState ? "Remove saved listing" : "Save listing"}
        >
          {isSavedState ? "♥" : "♡"}
        </button>
        <div className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1 text-[11px] uppercase tracking-[0.3em] text-slate-300">
          {listing.category}
        </div>
      </div>

      <div className="space-y-4 p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-2xl font-semibold text-white">{listing.price}</p>
            <h3 className="mt-3 text-lg font-semibold text-slate-100">{listing.title}</h3>
          </div>
        </div>

        <p className="text-sm leading-6 text-slate-400 line-clamp-2">{listing.description}</p>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>{listing.location}</span>
            <span className="hidden sm:inline">•</span>
            <span>{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(listing.createdAt))}</span>
          </div>
          <Link href={`/listing/${listing.id}`} className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-violet-500/10 px-4 py-2 text-sm font-semibold text-violet-200 transition duration-200 hover:border-white/20 hover:bg-violet-500/15">
            View listing
          </Link>
        </div>
      </div>
    </article>
  );
};
