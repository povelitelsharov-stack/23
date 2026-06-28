"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "@/components/Header";

export function ProfileSettingsPage() {
  const router = useRouter();
  const { user, isLoading, refreshUser, setUser } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (isLoading) return;
    if (!user || user.id === "guest") {
      router.replace("/");
      return;
    }

    setDisplayName(user.displayName || "");
    setLocation(user.location || "");
    setBio(user.bio || "");
    setAvatarUrl(user.avatarUrl || "");
    setAvatarPreview(user.avatarUrl || null);
  }, [user, isLoading, router]);

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setAvatarUrl(result);
      setAvatarPreview(result);
      setStatus("Profile photo selected. Save to update your profile.");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    const payload: Record<string, string> = {
      displayName,
      location,
      bio,
    };

    if (avatarUrl.startsWith("data:image/")) {
      payload.avatarUrl = avatarUrl;
    }

    try {
      const res = await fetch(`/api/users/me`, {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        if (res.status === 401) {
          setStatus("Session expired. Please sign in again.");
          router.push(`/auth?next=/profile/me/settings`);
          return;
        }

        const detailMessage = data?.details ? Object.values(data.details).join(" ") : undefined;
        setStatus(data?.error ? `${data.error}${detailMessage ? ` — ${detailMessage}` : ""}` : `Unable to save profile. (${res.status})`);
        return;
      }

      if (!data?.user) {
        setStatus("Profile update failed. Please try again.");
        return;
      }

      setUser(data.user);
      await refreshUser().catch(() => undefined);
      setDisplayName(data.user.displayName || "");
      setLocation(data.user.location || "");
      setBio(data.user.bio || "");
      setAvatarUrl(data.user.avatarUrl || "");
      setAvatarPreview(data.user.avatarUrl || null);
      router.push(`/profile/${data.user.id}`);
      return;
    } catch (error) {
      setStatus("Unable to save profile right now. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#07080d] text-slate-100">
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-10">Loading…</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-[32px] border border-white/10 bg-[#0c1120] p-6">
          <div className="flex flex-col gap-4">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Profile settings</p>
            <h1 className="text-3xl font-semibold text-white">Manage your public profile</h1>
            <p className="text-sm text-slate-400">Update your display name, bio, location, and avatar details.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 rounded-[32px] border border-white/10 bg-[#0d111a] p-6">
          {status && <div className="rounded-3xl bg-white/5 px-4 py-3 text-sm text-slate-200">{status}</div>}

          <label className="block text-sm text-slate-300">
            Display name
            <input
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              className="mt-2 w-full rounded-3xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-white outline-none focus:border-violet-400"
            />
          </label>

          <label className="block text-sm text-slate-300">
            Location
            <input
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="mt-2 w-full rounded-3xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-white outline-none focus:border-violet-400"
            />
          </label>

          <label className="block text-sm text-slate-300">
            Bio
            <textarea
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              rows={4}
              className="mt-2 w-full rounded-3xl border border-white/10 bg-[#0b0f18] px-4 py-3 text-white outline-none focus:border-violet-400"
            />
          </label>

          <label className="block text-sm text-slate-300">
            Profile photo
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="mt-2 block w-full rounded-3xl border border-dashed border-white/10 bg-[#0b0f18] px-4 py-3 text-sm text-slate-300 outline-none focus:border-violet-400"
            />
            <p className="mt-2 text-xs text-slate-500">PNG, JPG, or WEBP files are supported. The image is stored as a data URL in your profile.</p>
            {avatarPreview ? (
              <div className="mt-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/5">
                <img src={avatarPreview} alt="Profile preview" className="h-full w-full object-cover" />
              </div>
            ) : null}
          </label>

          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-3xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-violet-400"
          >
            Save changes
          </button>
        </form>
      </main>
    </div>
  );
}
