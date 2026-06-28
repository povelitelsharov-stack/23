import type { Listing } from "@/types/listing";
import type { UserProfile } from "@/types/user";

export type ValidationResult<T> = {
  isValid: boolean;
  errors: Record<string, string>;
  value?: T;
};

export type ListingFormPayload = Omit<Listing, "id" | "createdAt" | "sellerName" | "sellerRating" | "ownerId" | "status">;

export type ProfileUpdatePayload = Partial<Pick<
  UserProfile,
  "displayName" | "bio" | "location" | "avatarUrl"
>>;

const normalizeText = (value: unknown): string => {
  const rawValue = String(value ?? "").trim();
  return rawValue.replace(/<[^>]*>/g, "");
};

const isValidImageSource = (value: string) => {
  if (!value) {
    return false;
  }

  const trimmed = value.trim();

  if (trimmed.startsWith("data:image/")) {
    const mimeMatch = trimmed.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,/i);
    if (!mimeMatch) {
      return false;
    }
    const payload = trimmed.slice(trimmed.indexOf(",") + 1);
    return payload.length > 0 && payload.length <= 5 * 1024 * 1024 * 1.37;
  }

  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" && url.hostname.length > 0;
  } catch {
    return false;
  }
};

const normalizePrice = (price: string) => {
  const rawValue = String(price ?? "").trim();
  const sanitized = rawValue.replace(/[^0-9.,]/g, "").replace(/,/g, ".");
  const amount = Number(sanitized);

  if (!Number.isFinite(amount) || amount <= 0) {
    return "";
  }

  return `€${Number.isInteger(amount) ? amount.toString() : amount.toFixed(2)}`;
};

export const validateListingPayload = (
  payload: Partial<ListingFormPayload>
): ValidationResult<ListingFormPayload> => {
  const errors: Record<string, string> = {};
  const title = String(payload.title ?? "").trim();
  const description = String(payload.description ?? "").trim();
  const location = String(payload.location ?? "").trim();
  const category = String(payload.category ?? "").trim();
  const price = normalizePrice(String(payload.price ?? ""));
  const imageValues = Array.isArray(payload.images)
    ? payload.images.map((image) => String(image ?? "").trim()).filter(Boolean)
    : [];
  const images = imageValues.filter(isValidImageSource);
  const condition = (String(payload.condition ?? "") || undefined) as any;
  const brand = String(payload.brand ?? "").trim() || undefined;
  const availability = (String(payload.availability ?? "") || undefined) as any;
  const shippingAvailable = typeof payload.shippingAvailable === "boolean" ? payload.shippingAvailable : false;
  const subcategory = String(payload.subcategory ?? "").trim() || undefined;

  if (!title) {
    errors.title = "A title is required.";
  } else if (title.length < 5) {
    errors.title = "Use at least 5 characters for the title.";
  }

  if (!price) {
    errors.price = "Enter a valid price in euros.";
  }

  if (!description) {
    errors.description = "Please describe the item.";
  } else if (description.length < 20) {
    errors.description = "Provide more detail so buyers can make an informed choice.";
  }

  if (!location) {
    errors.location = "A location is required.";
  }

  if (!category || category.toLowerCase() === "all") {
    errors.category = "Choose a valid category.";
  }

  if (images.length === 0) {
    errors.images = "At least one photo is required.";
  } else if (images.length > 6) {
    errors.images = "You can upload up to 6 photos.";
  }

  if (condition && condition !== "new" && condition !== "like_new" && condition !== "used") {
    errors.condition = "Invalid condition.";
  }

  if (brand && brand.length > 60) {
    errors.brand = "Brand name is too long.";
  }

  if (subcategory && subcategory.length > 60) {
    errors.subcategory = "Subcategory name is too long.";
  }

  if (availability && availability !== "ready_to_ship" && availability !== "pickup") {
    errors.availability = "Invalid availability.";
  }

  const value: ListingFormPayload = {
    title,
    description,
    location,
    category,
    price,
    images: images.length ? images : [],
    condition: condition as any,
    brand,
    availability: availability as any,
    shippingAvailable,
    subcategory,
  };

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: Object.keys(errors).length === 0 ? value : undefined,
  };
};

export const validateProfilePayload = (
  payload: Partial<ProfileUpdatePayload>
): ValidationResult<ProfileUpdatePayload> => {
  const errors: Record<string, string> = {};

  const displayName = normalizeText(payload.displayName);
  const bio = normalizeText(payload.bio);
  const location = normalizeText(payload.location);
  const avatarUrl = normalizeText(payload.avatarUrl);

  if (displayName && displayName.length < 2) {
    errors.displayName = "Display name should be at least 2 characters.";
  }

  if (displayName.length > 80) {
    errors.displayName = "Display name must be 80 characters or less.";
  }

  if (bio.length > 280) {
    errors.bio = "Bio must be 280 characters or less.";
  }

  if (location.length > 80) {
    errors.location = "Location must be 80 characters or less.";
  }

  if (avatarUrl && !avatarUrl.startsWith("data:image/")) {
    errors.avatarUrl = "Avatar must be uploaded as an image file.";
  }

  const value: ProfileUpdatePayload = {
    displayName: displayName || undefined,
    bio: bio || undefined,
    location: location || undefined,
    avatarUrl: avatarUrl || undefined,
  };

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: Object.keys(errors).length === 0 ? value : undefined,
  };
};

export const validateSearchQuery = (query: string): ValidationResult<string> => {
  const sanitized = String(query ?? "").trim();
  const cleaned = sanitized.replace(/<[^>]*>/g, "");
  const errors: Record<string, string> = {};

  if (cleaned.length > 100) {
    errors.query = "Search terms must be shorter than 100 characters.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: cleaned,
  };
};
