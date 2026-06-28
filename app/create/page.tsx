"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/Header";
import { ListingForm } from "@/components/ListingForm";
import { useListingContext } from "@/hooks/listing-context";
import { Button } from "@/components/Button";

export default function CreateListingPage() {
  const router = useRouter();
  const { addListing } = useListingContext();

  const handleCreate = (listingData: Parameters<typeof addListing>[0]) => {
    Promise.resolve(addListing(listingData))
      .then(() => router.push("/"))
      .catch((err) => {
        // Let ListingForm show the error via promise rejection
        console.error("Create failed", err);
      });
  };

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100">
      <Header />
      <main className="animate-page-enter mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between gap-4 rounded-[32px] border border-white/10 bg-[#0c1120] p-6 shadow-[0_32px_90px_-44px_rgba(0,0,0,0.75)]">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">New listing</p>
            <h1 className="mt-3 text-3xl font-semibold text-white">Create a listing that sells fast.</h1>
          </div>
          <Link href="/">
            <Button variant="secondary">Back to marketplace</Button>
          </Link>
        </div>

        <ListingForm onSubmit={handleCreate} />
      </main>
    </div>
  );
}
