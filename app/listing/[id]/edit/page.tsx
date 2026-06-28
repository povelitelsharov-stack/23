"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/Header";
import { ListingForm } from "@/components/ListingForm";
import { useListingContext } from "@/hooks/listing-context";
import { useAuth } from "@/hooks/useAuth";

export default function EditListingPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;
  const { getListingById, updateListing } = useListingContext();
  const { user, isLoading } = useAuth();
  const listingId = typeof id === "string" ? id : Array.isArray(id) ? id[0] : null;
  const listing = listingId ? getListingById(listingId) : null;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#07080d] text-slate-100">
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-10">Loading…</main>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-[#07080d] text-slate-100">
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-10">Listing not found.</main>
      </div>
    );
  }

  if (!user || user.id === "guest" || listing.ownerId !== user.id) {
    return (
      <div className="min-h-screen bg-[#07080d] text-slate-100">
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-10">You do not have permission to edit this listing.</main>
      </div>
    );
  }

  const initial = {
    title: listing.title,
    description: listing.description,
    price: listing.price,
    category: listing.category,
    subcategory: listing.subcategory,
    images: listing.images,
    location: listing.location,
    condition: listing.condition,
    brand: listing.brand,
    availability: listing.availability,
    shippingAvailable: listing.shippingAvailable,
  };

  const handleUpdate = (payload: any) => {
    return Promise.resolve(updateListing?.(listingId ?? "", payload)).then(() => router.push(`/listing/${listingId}`));
  };

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100">
      <Header />
      <main className="animate-page-enter mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between gap-4 rounded-[32px] border border-white/10 bg-[#0c1120] p-6">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Edit listing</p>
            <h1 className="mt-3 text-3xl font-semibold text-white">Update your listing</h1>
          </div>
        </div>

        <ListingForm onSubmit={handleUpdate} initial={initial} />
      </main>
    </div>
  );
}
