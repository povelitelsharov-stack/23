import { supabase } from "@/services/supabase/client";

const IMAGE_BUCKET = "listing-images";

const createStoragePath = (listingId: string, fileName: string) => {
  const sanitizedName = fileName.replace(/[^a-zA-Z0-9_.-]/g, "_");
  const suffix = crypto.randomUUID();
  return `public/listings/${listingId}/${suffix}_${sanitizedName}`;
};

export type UploadedImage = {
  path: string;
  url: string;
};

export const uploadListingImage = async (
  file: File,
  listingId: string
): Promise<UploadedImage> => {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files are allowed.");
  }

  const storagePath = createStoragePath(listingId, file.name);

  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(storagePath, file, { cacheControl: "3600", upsert: false });

  if (error) {
    throw new Error(`Image upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(storagePath);

  if (!data || !data.publicUrl) {
    throw new Error("Image upload succeeded but public URL could not be generated.");
  }

  return {
    path: storagePath,
    url: data.publicUrl,
  };
};

export const uploadListingImages = async (
  listingId: string,
  files: File[]
): Promise<UploadedImage[]> => {
  const uploads = files.slice(0, 6).map((file) => uploadListingImage(file, listingId));
  return Promise.all(uploads);
};
