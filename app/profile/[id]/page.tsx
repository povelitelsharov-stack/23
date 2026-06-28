import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ProfileClient } from "@/components/ProfileClient";
import { getServerAuthUserFromCookie, AUTH_COOKIE_NAME } from "@/lib/auth/session";
import { getUserById, getReviewsForUser, getAllListings } from "@/lib/db";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cookiesStore = await cookies();
  const authUser = getServerAuthUserFromCookie(cookiesStore.get(AUTH_COOKIE_NAME)?.value);

  if (id === "me") {
    if (!authUser) {
      return redirect("/auth");
    }
    return redirect(`/profile/${authUser.id}`);
  }

  const profile = await getUserById(id);
  const reviews = profile && profile.id !== "guest" ? await getReviewsForUser(profile.id) : [];
  const allListings = await getAllListings();
  const ownerListings = profile
    ? allListings.filter((listing) => listing.ownerId === profile.id && listing.status !== "removed")
    : [];

  if (!profile) {
    return redirect("/auth");
  }

  return (
    <ProfileClient
      profileId={id}
      initialProfile={profile ?? null}
      initialReviews={reviews}
      initialListings={ownerListings}
      currentUserId={authUser?.id ?? ""}
    />
  );
}
