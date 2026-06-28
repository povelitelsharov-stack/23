"use client";

import { ListingProvider } from "@/hooks/listing-context";
import { AuthProvider } from "@/hooks/useAuth";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ListingProvider>{children}</ListingProvider>
    </AuthProvider>
  );
}
