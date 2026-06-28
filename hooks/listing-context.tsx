"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { categories as listingCategories } from "@/lib/listing-service";
import { useAuth } from "@/hooks/useAuth";
import type { Listing } from "@/types/listing";

type NewListingPayload = Omit<Listing, "id" | "createdAt" | "sellerName" | "sellerRating" | "ownerId" | "status">;

type ListingContextValue = {
  listings: Listing[];
  isLoading: boolean;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  activeCategory: string;
  setActiveCategory: (value: string) => void;
  subcategoryFilter: string;
  setSubcategoryFilter: (value: string) => void;
  savedItems: string[];
  toggleSave: (id: string) => void;
  filteredListings: Listing[];
  addListing: (listing: NewListingPayload) => Promise<any> | void;
  getListingById: (id: string) => Listing | undefined;
  updateListing?: (id: string, payload: Partial<NewListingPayload>) => Promise<Listing> | void;
  deleteListing?: (id: string) => Promise<boolean> | void;
  categories: string[];
  priceMin: number | null;
  priceMax: number | null;
  setPriceMin: (value: number | null) => void;
  setPriceMax: (value: number | null) => void;
  locationFilter: string;
  setLocationFilter: (value: string) => void;
  conditionFilter: "any" | "new" | "like_new" | "used";
  setConditionFilter: (value: "any" | "new" | "like_new" | "used") => void;
  uploadTimeFilter: "any" | "24h" | "7d" | "30d";
  setUploadTimeFilter: (value: "any" | "24h" | "7d" | "30d") => void;
};

const ListingContext = createContext<ListingContextValue | undefined>(undefined);

export const ListingProvider = ({ children }: { children: React.ReactNode }) => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoadingListings, setIsLoadingListings] = useState(true);
  const [listingsError, setListingsError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [priceMin, setPriceMin] = useState<number | null>(null);
  const [priceMax, setPriceMax] = useState<number | null>(null);
  const [locationFilter, setLocationFilter] = useState<string>("");
  const [subcategoryFilter, setSubcategoryFilter] = useState<string>("");
  const [conditionFilter, setConditionFilter] = useState<"any" | "new" | "like_new" | "used">("any");
  const [uploadTimeFilter, setUploadTimeFilter] = useState<"any" | "24h" | "7d" | "30d">("any");
  const [savedItems, setSavedItems] = useState<string[]>([]);
  const router = useRouter();
  const pathname = usePathname();
  const skipSyncRef = useRef(false);

  useEffect(() => {
    let active = true;

    const loadListings = async () => {
      setIsLoadingListings(true);
      setListingsError(null);

      try {
        const response = await fetch("/api/listings");
        if (!active) return;
        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          setListingsError(errorData?.error || "Unable to load listings.");
          return;
        }

        const data = await response.json();
        if (!active) return;
        if (!Array.isArray(data)) {
          setListingsError("Invalid listings response.");
          return;
        }

        setListings(data);
      } catch {
        if (!active) return;
        setListingsError("Unable to load listings.");
      } finally {
        if (active) setIsLoadingListings(false);
      }
    };

    loadListings();

    return () => {
      active = false;
    };
  }, []);

  // Initialize filters from URL query params on first mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search || "");

    const pMin = params.get("priceMin");
    const pMax = params.get("priceMax");
    const loc = params.get("location");
    const cond = params.get("condition");
    const uploaded = params.get("uploaded");
    const cat = params.get("category");
    const q = params.get("q");
    const sub = params.get("subcategory");

    if (pMin) setPriceMin(Number(pMin));
    if (pMax) setPriceMax(Number(pMax));
    if (loc) setLocationFilter(loc);
    if (sub) setSubcategoryFilter(sub);
    if (cond && (cond === "new" || cond === "used" || cond === "like_new")) setConditionFilter(cond as any);
    if (uploaded && (uploaded === "24h" || uploaded === "7d" || uploaded === "30d")) setUploadTimeFilter(uploaded as any);
    if (cat) setActiveCategory(cat);
    if (q) setSearchTerm(q);

    // Skip the immediate sync-back to URL
    skipSyncRef.current = true;
    const t = window.setTimeout(() => (skipSyncRef.current = false), 50);
    return () => window.clearTimeout(t);
  }, []);

  const filteredListings = useMemo(() => {
    return listings.filter((listing) => {
    // Exclude removed listings
    if (listing.status === "removed") return false;
      const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === "All" || listing.category === activeCategory;
      const priceValue = Number(String(listing.price).replace(/[^0-9.]/g, "")) || 0;
      const matchesPriceMin = priceMin === null || priceValue >= priceMin;
      const matchesPriceMax = priceMax === null || priceValue <= priceMax;
      const matchesLocation = !locationFilter || listing.location.toLowerCase().includes(locationFilter.toLowerCase());
      const matchesCondition = conditionFilter === "any" || listing.condition === conditionFilter;
      const matchesSubcategory = !subcategoryFilter || listing.subcategory === subcategoryFilter;
      let matchesUploadTime = true;
      if (uploadTimeFilter !== "any") {
        const created = new Date(listing.createdAt).getTime();
        const now = Date.now();
        const delta = now - created;
        if (uploadTimeFilter === "24h") matchesUploadTime = delta <= 1000 * 60 * 60 * 24;
        if (uploadTimeFilter === "7d") matchesUploadTime = delta <= 1000 * 60 * 60 * 24 * 7;
        if (uploadTimeFilter === "30d") matchesUploadTime = delta <= 1000 * 60 * 60 * 24 * 30;
      }

      return (
        matchesSearch &&
        matchesCategory &&
        matchesSubcategory &&
        matchesPriceMin &&
        matchesPriceMax &&
        matchesLocation &&
        matchesCondition &&
        matchesUploadTime
      );
    });
  }, [listings, searchTerm, activeCategory, subcategoryFilter, priceMin, priceMax, locationFilter, conditionFilter, uploadTimeFilter]);

  const { user } = useAuth();

  const addListing = useCallback(async (listing: NewListingPayload) => {
    if (!user || user.role === "guest") {
      throw new Error("You must be signed in to create a listing.");
    }

    try {
      const res = await fetch("/api/listings", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(listing),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Failed to create listing");
      }

      const created = await res.json();
      setListings((current) => [created, ...current]);
      return created;
    } catch (err) {
      throw err;
    }
  }, [user]);

  const updateListing = useCallback(async (id: string, payload: Partial<NewListingPayload>) => {
    if (!user || user.role === "guest") {
      throw new Error("You must be signed in to update this listing.");
    }

    const res = await fetch(`/api/listings/${id}`, {
      method: "PUT",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.error || "Failed to update listing");
    }

    const updated = await res.json();
    setListings((current) => {
      const existing = current.some((l) => l.id === id);
      if (existing) {
        return current.map((l) => (l.id === id ? updated : l));
      }
      return [updated, ...current];
    });
    return updated;
  }, [user]);

  const deleteListing = useCallback(async (id: string) => {
    if (!user || user.role === "guest") {
      throw new Error("You must be signed in to delete this listing.");
    }

    const res = await fetch(`/api/listings/${id}`, { method: "DELETE", credentials: "same-origin" });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.error || "Failed to delete listing");
    }

    setListings((current) => current.map((l) => (l.id === id ? { ...l, status: "removed" } : l)));
    return true;
  }, [user]);

  const toggleSave = useCallback((id: string) => {
    setSavedItems((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }, []);

  const getListingById = useCallback(
    (id: string) => listings.find((listing) => listing.id === id),
    [listings]
  );

  const value = useMemo(
    () => ({
      listings,
      isLoading: isLoadingListings,
      searchTerm,
      setSearchTerm,
      activeCategory,
      setActiveCategory,
      savedItems,
      toggleSave,
      filteredListings,
      addListing,
      getListingById,
      updateListing,
      deleteListing,
      categories: listingCategories,
      subcategoryFilter,
      setSubcategoryFilter,
      priceMin,
      priceMax,
      setPriceMin,
      setPriceMax,
      locationFilter,
      setLocationFilter,
      conditionFilter,
      setConditionFilter,
      uploadTimeFilter,
      setUploadTimeFilter,
    }),
    [
      listings,
      searchTerm,
      activeCategory,
      savedItems,
      filteredListings,
      toggleSave,
      addListing,
      getListingById,
      updateListing,
      deleteListing,
      priceMin,
      priceMax,
      locationFilter,
      conditionFilter,
      uploadTimeFilter,
    ]
  );

  // Sync filters to query string
  useEffect(() => {
    if (skipSyncRef.current) return;

    const params = new URLSearchParams();
    if (searchTerm) params.set("q", searchTerm);
    if (activeCategory && activeCategory !== "All") params.set("category", activeCategory);
    if (priceMin !== null) params.set("priceMin", String(priceMin));
    if (priceMax !== null) params.set("priceMax", String(priceMax));
    if (locationFilter) params.set("location", locationFilter);
    if (conditionFilter && conditionFilter !== "any") params.set("condition", conditionFilter);
    if (uploadTimeFilter && uploadTimeFilter !== "any") params.set("uploaded", uploadTimeFilter);
    if (subcategoryFilter) params.set("subcategory", subcategoryFilter);

    const qs = params.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;
    // replace to avoid adding history entries
    router.replace(url);
  }, [searchTerm, activeCategory, priceMin, priceMax, locationFilter, conditionFilter, uploadTimeFilter, pathname, router]);

  return <ListingContext.Provider value={value}>{children}</ListingContext.Provider>;
};

export const useListingContext = (): ListingContextValue => {
  const context = useContext(ListingContext);

  if (!context) {
    throw new Error("useListingContext must be used inside ListingProvider");
  }

  return context;
};
