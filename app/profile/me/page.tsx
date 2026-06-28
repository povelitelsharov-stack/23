import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getServerAuthUserFromCookie, AUTH_COOKIE_NAME } from "@/lib/auth/session";

export default async function ProfileMePage() {
  const cookiesStore = await cookies();
  const authUser = getServerAuthUserFromCookie(cookiesStore.get(AUTH_COOKIE_NAME)?.value);
  if (!authUser) {
    return redirect(`/auth?next=/profile/me`);
  }

  return redirect(`/profile/${authUser.id}`);
}
