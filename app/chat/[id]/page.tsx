import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { ChatClient } from "@/components/ChatClient";
import { getListingById, markConversationMessagesAsRead } from "@/lib/db";
import { getServerAuthUserFromCookie, AUTH_COOKIE_NAME } from "@/lib/auth/session";
import { cookies } from "next/headers";

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cookiesStore = await cookies();
  const authUser = getServerAuthUserFromCookie(cookiesStore.get(AUTH_COOKIE_NAME)?.value);

  if (!authUser) {
    return redirect(`/auth?next=/chat/${id}`);
  }

  const listing = await getListingById(id);
  if (!listing) {
    return redirect("/");
  }

  await markConversationMessagesAsRead(id, authUser.id);

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100">
      <Header />
      <main className="animate-page-enter mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ChatClient conversationId={id} listing={listing} currentUser={authUser} />
      </main>
    </div>
  );
}
