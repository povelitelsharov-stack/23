import type { Listing } from "@/types/listing";
import { initialListings } from "@/data/listings";

export const categoryTree: Record<string, string[]> = {
  Electronics: ["Phones", "Laptops", "PC", "Cameras", "Audio"],
  Clothing: ["Men", "Women", "Shoes - Sneakers", "Shoes - Boots", "Outerwear"],
  Home: ["Decor", "Furniture", "Kitchen", "Garden"],
  Hobbies: ["Music", "Instruments", "Art", "Collectibles"],
};

export const categories = ["All", ...Object.keys(categoryTree)];

export const getAllListings = (): Listing[] => {
  return [...initialListings];
};

export const getListingById = (id: string): Listing | undefined => {
  return initialListings.find((listing) => listing.id === id);
};

export const generateListingId = (): string => {
  return Date.now().toString();
};

export const formatCreatedAt = (createdAt: string): string => {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(createdAt));
};
