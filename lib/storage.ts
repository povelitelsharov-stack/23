import type { Listing } from "@/types/listing";

export const getListings = (): Listing[] => [];

export const saveListings = (_listings: Listing[]) => {
  // Intentionally left empty: listings are fetched from the backend and kept in component state.
};

export const addListing = (listing: Listing): Listing[] => [listing];

export const getListingById = (_id: string): Listing | undefined => undefined;

export const getSavedItems = (): string[] => [];

export const saveSavedItems = (_savedItems: string[]) => {
  // Intentionally left empty: saved items remain client-side state only.
};
