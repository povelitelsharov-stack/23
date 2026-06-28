import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ProfileClient } from "@/components/ProfileClient";
import { AUTH_COOKIE_NAME, getServerAuthUserFromCookie } from "@/lib/auth/session";
import { getReviewsForUser, getAllListings, getUserById } from "@/lib/db";

export default async function GuestProfilePage() {
  const cookiesStore = await cookies();
  const authUser = getServerAuthUserFromCookie(cookiesStore.get(AUTH_COOKIE_NAME)?.value);
  if (!authUser) {
    return redirect("/auth");
  }

  const profile = await getUserById(authUser.id);
  const reviews = profile ? await getReviewsForUser(profile.id) : [];
  const allListings = await getAllListings();
  const ownerListings = profile
    ? allListings.filter((listing) => listing.ownerId === profile.id && listing.status !== "removed")
    : [];

  return (
    <ProfileClient
      profileId="guest"
      initialProfile={profile ?? null}
      initialReviews={reviews}
      initialListings={ownerListings}
      currentUserId={authUser.id}
    />
  );
}
