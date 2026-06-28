import { supabase } from "@/services/supabase/client";
import type { Listing } from "@/types/listing";
import type { UploadedImage } from "@/services/supabase/storage";

export type ListingDraft = Omit<Listing, "id" | "createdAt" | "sellerId" | "sellerName" | "sellerRating" | "status" | "images"> & {
  images: UploadedImage[];
};

export const fetchListingById = async (listingId: string) => {
  const { data, error } = await supabase
    .from("listings")
    .select("*, seller:profiles(id, username, display_name, avatar_url, rating, trust_score, created_at)")
    .eq("id", listingId)
    .single();

  if (error) {
    throw error;
  }

  return data as Listing;
};

export const createListing = async (draft: ListingDraft) => {
  const sanitized = {
    title: draft.title.trim(),
    description: draft.description.trim(),
    category: draft.category.trim(),
    location: draft.location.trim(),
    price: draft.price.trim(),
    images: draft.images.map((image) => ({ path: image.path, url: image.url })),
    status: "active",
  };

  const { data, error } = await supabase.from("listings").insert(sanitized).select("*").single();

  if (error) {
    throw error;
  }

  return data as Listing;
};
