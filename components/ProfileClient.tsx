"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useListingContext } from "@/hooks/listing-context";
import type { Listing } from "@/types/listing";
import type { Review } from "@/types/review";
import type { UserProfile } from "@/types/user";

export type ProfileClientProps = {
  profileId: string;
  initialProfile: UserProfile | null;
  initialReviews: Review[];
  initialListings: Listing[];
  currentUserId: string;
};

export const ProfileClient = ({
  profileId,
  initialProfile,
  initialReviews,
  initialListings,
  currentUserId,
}: ProfileClientProps) => {
  const router = useRouter();
  const { user: currentUser, isLoading } = useAuth();
  const { listings, savedItems } = useListingContext();
  const [profile, setProfile] = useState<UserProfile | null>(initialProfile);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const viewingCurrent = Boolean(profile?.id && currentUser?.id && profile.id === currentUser.id && currentUser.id !== "guest");

  const ownerListings = useMemo(() => {
    if (!profile) {
      return initialListings;
    }

    const currentOwnerListings = listings.filter(
      (item) => item.ownerId === profile.id && item.status !== "removed"
    );

    return currentOwnerListings.length ? currentOwnerListings : initialListings.filter((item) => item.ownerId === profile.id);
  }, [initialListings, listings, profile]);

  const savedListings = useMemo(() => {
    const sourceListings = listings.length ? listings : initialListings;
    return sourceListings.filter((item) => savedItems.includes(item.id) && item.status !== "removed");
  }, [initialListings, listings, savedItems]);

  const canReview = Boolean(profile && profile.id !== "guest" && !viewingCurrent && currentUser?.role !== "guest");

  useEffect(() => {
    if (currentUser?.id && currentUser.id === profileId) {
      setProfile(initialProfile ?? currentUser);
      return;
    }

    setProfile(initialProfile ?? null);
  }, [currentUser, initialProfile, profileId]);

  const handleReviewSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!canReview || !profile) return;
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/users/${profile.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Could not submit review.");
      }

      setProfile(data.user ?? profile);
      setReviews(data.reviews ?? reviews);
      setRating(5);
      setComment("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if ((profileId === "me" && isLoading) || (!profile && !loadError && !profileId)) {
    return (
      <div className="min-h-screen bg-[#07080d] text-slate-100">
        <main className="mx-auto max-w-5xl px-4 py-10">Loading profile…</main>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#07080d] text-slate-100">
        <main className="mx-auto max-w-5xl px-4 py-10">
          <div className="rounded-[32px] border border-white/10 bg-[#0c1120] p-6 text-slate-200">
            <h1 className="text-3xl font-semibold text-white">Profile not found</h1>
            <p className="mt-3 text-sm text-slate-400">
              {loadError || "We couldn’t find this user. Check the URL or return to the marketplace."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:border-white/20 hover:bg-white/10">
                Return to marketplace
              </Link>
              <Link href="/profile/me" className="rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-400">
                Go to my profile
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100">
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-white/10 bg-[#0c1120] p-4">
          <Link href="/" className="text-sm font-semibold text-violet-200 transition hover:text-violet-100">
            ← Back to marketplace
          </Link>
          <span className="text-sm text-slate-400">Profile overview</span>
        </div>

        <div className="mb-8 rounded-[20px] border border-white/10 bg-[#0c1120] p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-white/5 text-3xl text-white">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt={profile.displayName} className="h-full w-full object-cover" />
              ) : (
                <span>{profile.displayName?.[0] ?? profile.username?.[0] ?? "U"}</span>
              )}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
                  className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:border-white/20 hover:bg-white/10"
                >
                  ← Back
                </button>
                <div>
                  <p className="text-3xl font-semibold text-white">{profile.displayName || profile.username || "Unknown user"}</p>
                  <p className="mt-2 text-sm text-slate-400">{profile.bio || "No profile description yet."}</p>
                </div>

                {viewingCurrent && (
                  <Link href={`/profile/${profile.id}/settings`} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:border-white/20 hover:bg-white/10">
                    Edit profile
                  </Link>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-300">
                <span className="rounded-full bg-white/5 px-3 py-2">{profile.rating.toFixed(1)} ★ rating</span>
                <span className="rounded-full bg-white/5 px-3 py-2">{reviews.length} reviews</span>
                <span className="rounded-full bg-white/5 px-3 py-2">{profile.trustScore} trust</span>
                {profile.worldIdVerified && (
                  <span className="rounded-full bg-emerald-500/10 px-3 py-2 text-emerald-200">World ID verified</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <section className="grid gap-6 xl:grid-cols-[2.2fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-[28px] border border-white/10 bg-[#0d111a] p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Listings</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Active offers</h2>
                </div>
                {viewingCurrent && (
                  <Link href="/create" className="text-sm text-slate-300">Create listing</Link>
                )}
              </div>

              {ownerListings.length === 0 ? (
                <p className="mt-4 text-sm text-slate-400">No listings found for this user.</p>
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {ownerListings.map((item) => (
                    <Link key={item.id} href={`/listing/${item.id}`} className="block rounded-3xl border border-white/10 bg-[#111827] p-4 transition hover:border-white/20">
                      {item.images?.[0] ? (
                        <img src={item.images[0]} alt={item.title} className="mb-3 h-32 w-full rounded-2xl object-cover" />
                      ) : null}
                      <p className="font-semibold text-white">{item.title}</p>
                      <p className="mt-2 text-sm text-slate-400">{item.price} • {item.location}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {viewingCurrent && (
              <div className="rounded-[28px] border border-white/10 bg-[#0d111a] p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Saved</p>
                    <h2 className="mt-2 text-2xl font-semibold text-white">Saved listings</h2>
                  </div>
                </div>

                {savedListings.length === 0 ? (
                  <p className="mt-4 text-sm text-slate-400">You have no saved listings yet.</p>
                ) : (
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {savedListings.map((item) => (
                      <Link key={item.id} href={`/listing/${item.id}`} className="block rounded-3xl border border-white/10 bg-[#111827] p-4 transition hover:border-white/20">
                        {item.images?.[0] ? (
                          <img src={item.images[0]} alt={item.title} className="mb-3 h-32 w-full rounded-2xl object-cover" />
                        ) : null}
                        <p className="font-semibold text-white">{item.title}</p>
                        <p className="mt-2 text-sm text-slate-400">{item.price} • {item.location}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="rounded-[28px] border border-white/10 bg-[#0d111a] p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Reviews</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Seller feedback</h2>
                </div>
              </div>

              {reviews.length === 0 ? (
                <p className="mt-4 text-sm text-slate-400">No reviews yet. Leave feedback after a purchase.</p>
              ) : (
                <div className="mt-6 space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="rounded-3xl border border-white/10 bg-[#0b0f18] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-white">{review.reviewerName}</p>
                          <p className="text-sm text-slate-400">{review.rating} ★</p>
                        </div>
                        <p className="text-xs uppercase tracking-[0.28em] text-slate-500">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                      {review.comment && <p className="mt-3 text-sm leading-6 text-slate-300">{review.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {!viewingCurrent && (
            <div className="space-y-6 rounded-[28px] border border-white/10 bg-[#0d111a] p-6">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Leave feedback</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Rate this seller</h2>
              </div>

              {error && <p className="rounded-3xl bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p>}

              {currentUser?.role === "guest" ? (
                <p className="text-sm text-slate-400">Sign in to leave feedback for this seller.</p>
              ) : profile?.id === "guest" ? (
                <p className="text-sm text-slate-400">Guest profiles cannot receive reviews.</p>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <label className="block text-sm text-slate-300">
                    Rating
                    <select
                      value={rating}
                      onChange={(event) => setRating(Number(event.target.value))}
                      className="mt-2 w-full rounded-3xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-white outline-none focus:border-violet-400"
                    >
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>{value} stars</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm text-slate-300">
                    Comment
                    <textarea
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      rows={4}
                      className="mt-2 w-full rounded-3xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-white outline-none focus:border-violet-400"
                      placeholder="Share your experience with this seller"
                    />
                  </label>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex w-full items-center justify-center rounded-3xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? "Submitting…" : "Submit review"}
                  </button>
                </form>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
