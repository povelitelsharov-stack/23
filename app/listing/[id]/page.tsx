import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { ListingDetail } from "@/components/ListingDetail";
import { getAllListings, getListingById } from "@/lib/db";

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listing = await getListingById(id);

  if (!listing) {
    notFound();
  }

  const allListings = await getAllListings();
  const similarListings = allListings.filter((item) => item.category === listing.category && item.id !== listing.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100">
      <Header />
      <main className="animate-page-enter mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ListingDetail listing={listing} similarListings={similarListings} />
      </main>
    </div>
  );
}
