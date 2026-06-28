import { useMemo, useState } from "react";
import { getAllListings } from "@/lib/listing-service";
import type { Listing } from "@/types/listing";

export const useListings = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [savedItems, setSavedItems] = useState<string[]>([]);
  const [items, setItems] = useState<Listing[]>(getAllListings());

  const filteredListings = useMemo(() => {
    return items.filter((listing) => {
      const matchesSearch = listing.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = activeCategory === "All" || listing.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [items, searchTerm, activeCategory]);

  const toggleSave = (id: string) => {
    setSavedItems((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const addListing = (listing: Listing) => {
    setItems((current) => [listing, ...current]);
  };

  return {
    searchTerm,
    setSearchTerm,
    activeCategory,
    setActiveCategory,
    savedItems,
    toggleSave,
    filteredListings,
    addListing,
  };
};
