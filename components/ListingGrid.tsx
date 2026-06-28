import type { Listing } from "@/types/listing";
import { ListingCard } from "@/components/ListingCard";

type ListingGridProps = {
  listings: Listing[];
  savedItems: string[];
  onToggleSave: (id: string) => void;
};

export const ListingGrid = ({ listings, savedItems, onToggleSave }: ListingGridProps) => {
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {listings.map((listing) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          isSaved={savedItems.includes(listing.id)}
          onToggleSave={onToggleSave}
        />
      ))}
    </div>
  );
};
