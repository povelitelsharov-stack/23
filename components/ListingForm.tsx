import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { TextArea } from "@/components/TextArea";
import { categories as listingCategories, categoryTree } from "@/lib/listing-service";
import { validateListingPayload, type ListingFormPayload } from "@/lib/validation";

const categoryOptions = listingCategories.filter((category) => category !== "All");
const MAX_IMAGES = 6;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

type ListingFormProps = {
  onSubmit: (listing: ListingFormPayload) => Promise<any> | void;
  initial?: Partial<ListingFormPayload>;
};

export const ListingForm = ({ onSubmit, initial }: ListingFormProps) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial?.price ?? "");
  const [category, setCategory] = useState(initial?.category ?? categoryOptions[0] ?? "Electronics");
  const [subcategory, setSubcategory] = useState(initial?.subcategory ?? "");
  const [location, setLocation] = useState(initial?.location ?? "");
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [condition, setCondition] = useState<"new" | "like_new" | "used">((initial?.condition as any) ?? "used");
  const [brand, setBrand] = useState(initial?.brand ?? "");
  const [availability, setAvailability] = useState<"ready_to_ship" | "pickup">((initial?.availability as any) ?? "ready_to_ship");
  const [shippingAvailable, setShippingAvailable] = useState<boolean>(Boolean(initial?.shippingAvailable));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const validImages = useMemo(() => images.filter(Boolean), [images]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPrice("");
    setCategory(categoryOptions[0] ?? "Electronics");
    setLocation("");
    setImages([]);
    setSubcategory("");
    setCondition("used");
    setBrand("");
    setAvailability("ready_to_ship");
    setShippingAvailable(false);
    setErrors({});
  };

  const clearError = (field: string) => {
    setErrors((current) => {
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) {
      return;
    }

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setServerError("You have reached the maximum number of images.");
      return;
    }
    const fileArray = Array.from(files)
      .filter((file) => {
        if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
          setServerError("Only JPG, PNG, WEBP, and GIF images are supported.");
          return false;
        }
        if (file.size > MAX_IMAGE_BYTES) {
          setServerError("Each image must be 5MB or smaller.");
          return false;
        }
        return true;
      })
      .slice(0, remainingSlots);

    if (fileArray.length === 0) {
      return;
    }

    const readers = fileArray.map(
      (file) =>
        new Promise<string | null>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers).then((results) => {
      const nextImages = results.filter(Boolean) as string[];
      if (nextImages.length) {
        setImages((current) => [...current, ...nextImages].slice(0, MAX_IMAGES));
        clearError("images");
      }
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const payload: ListingFormPayload = {
      title,
      description,
      price,
      category,
      subcategory,
      images: validImages,
      location,
      condition,
      brand,
      availability,
      shippingAvailable,
    };

    const validation = validateListingPayload(payload);

    if (!validation.isValid || !validation.value) {
      setErrors(validation.errors);
      setServerError("Please fix the highlighted fields and try again.");
      return;
    }

    setLoading(true);
    setServerError(null);
    Promise.resolve(onSubmit(validation.value))
      .then(() => {
        resetForm();
      })
      .catch((err) => {
        setServerError(err?.message || "Failed to publish listing. Please try again.");
      })
      .finally(() => setLoading(false));
  };

  const removeImage = (index: number) => {
    setImages((current) => current.filter((_, idx) => idx !== index));
    clearError("images");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[32px] border border-white/10 bg-[#0f121c] p-6 shadow-[0_32px_90px_-44px_rgba(0,0,0,0.75)]">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Create listing</p>
        <h1 className="text-3xl font-semibold tracking-tight text-white">Sell your item with a premium listing.</h1>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          id="listing-title"
          label="Title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            clearError("title");
          }}
          placeholder="Vintage leather jacket"
          required
          maxLength={80}
        />
        <Input
          id="listing-price"
          label="Price"
          value={price}
          onChange={(event) => {
            setPrice(event.target.value);
            clearError("price");
          }}
          placeholder="120"
          inputMode="decimal"
          required
          maxLength={16}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-sm text-slate-200" htmlFor="listing-condition">
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-slate-400">Condition</span>
            <select
              id="listing-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value as any)}
              className="w-full rounded-3xl border border-white/10 bg-[#0d111a] px-4 py-3 text-sm text-slate-100 outline-none transition duration-200 focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
            >
              <option value="used">Used</option>
              <option value="like_new">Like new</option>
              <option value="new">New</option>
            </select>
          </label>
        </div>

        <Input
          id="listing-brand"
          label="Brand"
          value={brand}
          onChange={(event) => setBrand(event.target.value)}
          placeholder="Brand or maker"
          maxLength={60}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-sm text-slate-200" htmlFor="listing-category">
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-slate-400">Category</span>
            <select
              id="listing-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setSubcategory("");
                clearError("category");
              }}
              className="w-full rounded-3xl border border-white/10 bg-[#0d111a] px-4 py-3 text-sm text-slate-100 outline-none transition duration-200 focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
              aria-invalid={Boolean(errors.category)}
              required
            >
              {categoryOptions.map((option) => (
                <option key={option} value={option} className="bg-[#0d111a] text-slate-100">
                  {option}
                </option>
              ))}
            </select>
              <div className="mt-3">
                <label className="block text-sm text-slate-200" htmlFor="listing-subcategory">
                  <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-slate-400">Subcategory</span>
                  <select
                    id="listing-subcategory"
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    className="w-full rounded-3xl border border-white/10 bg-[#0d111a] px-4 py-3 text-sm text-slate-100 outline-none transition duration-200 focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
                  >
                    <option value="">None</option>
                    {(categoryTree[category] ?? []).map((sc) => (
                      <option key={sc} value={sc} className="bg-[#0d111a] text-slate-100">
                        {sc}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
          </label>
          {errors.category && <p className="text-sm text-rose-300">{errors.category}</p>}
        </div>

        <Input
          id="listing-location"
          label="Location"
          value={location}
          onChange={(event) => {
            setLocation(event.target.value);
            clearError("location");
          }}
          placeholder="Amsterdam"
          required
          maxLength={50}
        />
      </div>

      <TextArea
        id="listing-description"
        label="Description"
        value={description}
        onChange={(event) => {
          setDescription(event.target.value);
          clearError("description");
        }}
        placeholder="Describe the condition, style and why it stands out."
        required
        maxLength={500}
      />
      {errors.description && <p className="text-sm text-rose-300">{errors.description}</p>}

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-sm text-slate-200" htmlFor="listing-availability">
            <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-slate-400">Availability</span>
            <select
              id="listing-availability"
              value={availability}
              onChange={(e) => setAvailability(e.target.value as any)}
              className="w-full rounded-3xl border border-white/10 bg-[#0d111a] px-4 py-3 text-sm text-slate-100 outline-none transition duration-200 focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20"
            >
              <option value="ready_to_ship">Ready to ship</option>
              <option value="pickup">Pickup</option>
            </select>
          </label>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-200">
            <input type="checkbox" checked={shippingAvailable} onChange={(e) => setShippingAvailable(e.target.checked)} className="h-4 w-4" />
            <span>Shipping available</span>
          </label>
        </div>
      </div>

      <div className="space-y-4 rounded-3xl border border-white/10 bg-white/5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white">Images</p>
            <p className="text-xs text-slate-400">Upload from your device or use the camera.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading || images.length >= MAX_IMAGES}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition duration-200 hover:border-white/20 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Upload photos
            </button>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-400">
              {images.length}/{MAX_IMAGES}
            </span>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          multiple
          className="sr-only"
          onChange={(event) => {
            handleFiles(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />

        {images.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {images.map((image, index) => (
              <div key={`${image}-${index}`} className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#0d111a]">
                <img src={image} alt={`Listing preview ${index + 1}`} className="h-40 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute right-3 top-3 rounded-full bg-black/60 px-3 py-2 text-sm text-white transition duration-200 hover:bg-white/10"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">Choose up to 6 photos from your device. No URLs allowed.</p>
        )}

        {errors.images && <p className="text-sm text-rose-300">{errors.images}</p>}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-sm text-slate-400">
          <p className="font-medium text-white">Preview</p>
          <p>Submit a listing that feels polished and easy to browse.</p>
        </div>
        <Button type="submit" disabled={loading}>{loading ? "Publishing..." : "Publish listing"}</Button>
      </div>
      {serverError && <p className="mt-2 text-sm text-rose-300">{serverError}</p>}
    </form>
  );
};
