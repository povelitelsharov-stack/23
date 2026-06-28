"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Listing } from "@/types/listing";
import { Button } from "@/components/Button";
import { useListingContext } from "@/hooks/listing-context";
import { useAuth } from "@/hooks/useAuth";
import { ListingGrid } from "@/components/ListingGrid";
import { formatCreatedAt } from "@/lib/listing-service";

type ListingDetailProps = {
  listing: Listing;
  similarListings: Listing[];
};

export const ListingDetail = ({ listing, similarListings }: ListingDetailProps) => {
  const { deleteListing, savedItems, toggleSave } = useListingContext();
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const isOwner = Boolean(user?.id && listing?.ownerId && user.id === listing.ownerId);
  const isAuthenticated = Boolean(user && user.role !== "guest");
  const [activeImage, setActiveImage] = useState(0);
  const [pendingImage, setPendingImage] = useState<number | null>(null);
  const [transitionDirection, setTransitionDirection] = useState<"left" | "right">("right");
  const [isSliding, setIsSliding] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const galleryImages = useMemo(() => listing.images, [listing.images]);

  useEffect(() => {
    if (!isSliding || pendingImage === null) {
      return;
    }

    const timer = window.setTimeout(() => {
      setActiveImage(pendingImage);
      setPendingImage(null);
      setIsSliding(false);
    }, 320);

    return () => window.clearTimeout(timer);
  }, [isSliding, pendingImage]);

  const startSlide = (nextIndex: number, direction: "left" | "right") => {
    if (isSliding || nextIndex === activeImage) {
      return;
    }

    setTransitionDirection(direction);
    setPendingImage(nextIndex);
    setIsSliding(true);
  };

  const showPreviousImage = () => {
    const nextIndex = (activeImage - 1 + galleryImages.length) % galleryImages.length;
    startSlide(nextIndex, "right");
  };

  const showNextImage = () => {
    const nextIndex = (activeImage + 1) % galleryImages.length;
    startSlide(nextIndex, "left");
  };

  const handleContactSeller = () => {
    if (isLoading) {
      return;
    }

    if (!isAuthenticated) {
      router.push(`/auth?next=/chat/${listing.id}`);
      return;
    }

    if (isOwner) {
      return;
    }

    router.push(`/chat/${listing.id}`);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) {
      return;
    }

    const touchEndX = event.changedTouches[0]?.clientX ?? null;
    if (touchEndX === null) {
      touchStartX.current = null;
      return;
    }

    const delta = touchEndX - touchStartX.current;
    const swipeThreshold = 48;

    if (delta < -swipeThreshold) {
      showNextImage();
    } else if (delta > swipeThreshold) {
      showPreviousImage();
    }

    touchStartX.current = null;
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-8 xl:grid-cols-[1.55fr_0.95fr]">
        <div className="space-y-6 rounded-[32px] border border-white/10 bg-[#0f121c] p-6 shadow-[0_32px_90px_-44px_rgba(0,0,0,0.75)]">
          <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0b0f18]">
            <div
              className="relative h-[420px] w-full"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="absolute inset-0 overflow-hidden">
                <div
                  className={`absolute inset-0 slide-image current ${isSliding ? `slide-${transitionDirection}` : ""}`}
                >
                  <Image
                    src={galleryImages[activeImage]}
                    alt={`${listing.title} image ${activeImage + 1}`}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 65vw"
                  />
                </div>

                {isSliding && pendingImage !== null && (
                  <div
                    className={`absolute inset-0 slide-image next slide-${transitionDirection}`}
                  >
                    <Image
                      src={galleryImages[pendingImage]}
                      alt={`${listing.title} image ${pendingImage + 1}`}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 65vw"
                    />
                  </div>
                )}
              </div>

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPreviousImage}
                    aria-label="Previous image"
                    className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 bg-black/40 px-3 py-3 text-white transition duration-200 hover:bg-black/60"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={showNextImage}
                    aria-label="Next image"
                    className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 bg-black/40 px-3 py-3 text-white transition duration-200 hover:bg-black/60"
                  >
                    ›
                  </button>
                </>
              )}
            </div>
            <div className="absolute bottom-4 left-4 rounded-full bg-black/60 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-200">
              {activeImage + 1}/{galleryImages.length}
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1">
            {galleryImages.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => startSlide(index, index > activeImage ? "left" : "right")}
                className={`flex h-20 min-w-[100px] overflow-hidden rounded-3xl border p-1 transition duration-200 ${
                  activeImage === index ? "border-violet-400/70" : "border-white/10 hover:border-white/20"
                }`}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={image}
                    alt={`${listing.title} thumbnail ${index + 1}`}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="100px"
                  />
                </div>
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
              <span className="rounded-full bg-white/5 px-3 py-2 uppercase tracking-[0.3em] text-slate-300">{listing.category}</span>
              <span className="rounded-full bg-white/5 px-3 py-2">{listing.location}</span>
              <span className="rounded-full bg-white/5 px-3 py-2">Listed {formatCreatedAt(listing.createdAt)}</span>
            </div>

            <div className="flex flex-col gap-4 rounded-[28px] border border-white/10 bg-[#0d111a] p-6">
              <div className="flex flex-col gap-2">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Price</p>
                <p className="text-4xl font-semibold tracking-tight text-white">{listing.price}</p>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-2xl font-semibold text-white">{listing.title}</p>
                <p className="text-sm leading-7 text-slate-300">{listing.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!isOwner && (
                  <Button variant="primary" type="button" onClick={handleContactSeller}>
                    Contact seller
                  </Button>
                )}
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => toggleSave(listing.id)}
                >
                  {savedItems.includes(listing.id) ? "Saved" : "Save"}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-6 rounded-[32px] border border-white/10 bg-[#0f121c] p-6 shadow-[0_32px_90px_-44px_rgba(0,0,0,0.75)]">
          <div className="space-y-4">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Seller</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">{listing.sellerName}</h2>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <span className="text-slate-400">Trusted seller in {listing.location}</span>
            </div>
          </div>

          <div className="rounded-[28px] bg-[#0b0f18] p-5 text-sm text-slate-300">
            <p className="mb-3 text-white">Listing details</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3 rounded-3xl bg-white/5 px-4 py-3">
                <span className="text-slate-400">Category</span>
                <span className="text-white">{listing.category}</span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-3xl bg-white/5 px-4 py-3">
                <span className="text-slate-400">Condition</span>
                <span className="text-white">Like new</span>
              </div>
              <div className="flex items-center justify-between gap-3 rounded-3xl bg-white/5 px-4 py-3">
                <span className="text-slate-400">Availability</span>
                <span className="text-white">Ready to ship</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-[28px] border border-white/10 bg-[#0b0f18] p-5">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Quick actions</p>
            <Link href="/create" className="inline-flex w-full items-center justify-center rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition duration-200 hover:border-white/20 hover:bg-white/10">
              Create a listing
            </Link>
            <Link href="/" className="inline-flex w-full items-center justify-center rounded-3xl border border-white/10 bg-violet-500/15 px-4 py-3 text-sm font-semibold text-violet-200 transition duration-200 hover:bg-violet-500/25">
              Browse more listings
            </Link>

            {/* Owner-only actions */}
            {isOwner && (
              <div className="mt-3 flex flex-col gap-2">
                <Link href={`/listing/${listing.id}/edit`} className="inline-flex w-full items-center justify-center rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white transition duration-200 hover:border-white/20 hover:bg-white/10">
                  Edit listing
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    if (!confirm("Delete this listing? This action cannot be undone.")) return;
                    try {
                      await deleteListing?.(listing.id);
                      window.location.href = "/";
                    } catch (err) {
                      alert((err as any)?.message || "Failed to delete listing");
                    }
                  }}
                  className="inline-flex w-full items-center justify-center rounded-3xl border border-rose-400 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-300 transition duration-200 hover:bg-rose-500/20"
                >
                  Delete listing
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>

      <section className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Similar items</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">People also like</h2>
          </div>
          <p className="text-sm text-slate-400">Explore matching listings from the marketplace.</p>
        </div>

        <ListingGrid listings={similarListings} savedItems={savedItems} onToggleSave={toggleSave} />
      </section>
    </div>
  );
};
