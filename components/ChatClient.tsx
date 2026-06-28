"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Listing } from "@/types/listing";
import type { Message } from "@/types/chat";
import type { UserProfile } from "@/types/user";
import { Button } from "@/components/Button";
import { formatCreatedAt } from "@/lib/listing-service";

type ChatClientProps = {
  conversationId: string;
  listing: Listing;
  currentUser: UserProfile;
};

export const ChatClient = ({ conversationId, listing, currentUser }: ChatClientProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const sellerName = listing.sellerName || "Seller";
  const userIsSeller = currentUser.id === listing.ownerId;
  const counterpartName = userIsSeller ? "Buyer" : sellerName;

  const loadMessages = async () => {
    setStatus(null);
    setIsLoading(true);
    try {
      const res = await fetch(`/api/messages/${conversationId}`, {
        credentials: "same-origin",
      });
      const data = await res.json().catch(() => null);
      if (res.ok && Array.isArray(data?.messages)) {
        setMessages(data.messages);
      } else {
        setMessages([]);
        setStatus(data?.error || "Unable to load messages.");
      }
    } catch {
      setMessages([]);
      setStatus("Unable to load messages. Check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [conversationId]);

  useEffect(() => {
    if (!messagesEndRef.current) return;
    messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    setIsSending(true);

    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          conversationId,
          senderId: currentUser.id,
          content: newMessage.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.message) {
        setMessages((current) => [...current, data.message]);
        setNewMessage("");
        setStatus(null);
      } else {
        setStatus(data?.error || "Unable to send message.");
      }
    } catch {
      alert("Unable to send message.");
    } finally {
      setIsSending(false);
    }
  };

  const lastSeen = useMemo(() => {
    if (!messages.length) return "No messages yet.";
    return `Last activity ${formatCreatedAt(messages[messages.length - 1].createdAt)}`;
  }, [messages]);

  return (
    <div className="space-y-6 rounded-[32px] border border-white/10 bg-[#0f121c] p-6 shadow-[0_32px_90px_-44px_rgba(0,0,0,0.75)]">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Chat with seller</p>
        <h1 className="text-3xl font-semibold text-white">{listing.title}</h1>
        <p className="text-sm text-slate-400">{lastSeen}</p>
      </div>

      <div className="flex min-h-[420px] flex-col rounded-[28px] border border-white/10 bg-[#0b0f18] p-5">
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-500/20 text-sm font-semibold text-white">
              {counterpartName?.[0] ?? "S"}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{counterpartName}</p>
              <p className="text-xs text-slate-500">{messages.length ? `Last message ${formatCreatedAt(messages[messages.length - 1].createdAt)}` : "No messages yet"}</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">Active now</span>
        </div>

        <div className="flex-1 overflow-y-auto pr-2">
          {isLoading ? (
            <p className="text-sm text-slate-400">Loading conversation…</p>
          ) : messages.length === 0 ? (
            <p className="text-sm text-slate-400">No messages yet. Start the conversation with the seller.</p>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => {
                const isOwn = message.senderId === currentUser.id;
                return (
                  <div
                    key={message.id}
                    className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`max-w-[80%] rounded-3xl p-4 text-sm leading-6 ${isOwn ? "rounded-br-[6px] rounded-bl-3xl rounded-tr-3xl bg-violet-500 text-white" : "rounded-bl-[6px] rounded-br-3xl rounded-tl-3xl bg-white/5 text-slate-200"}`}>
                      <div className="mb-2 flex items-center justify-between gap-3 text-xs text-slate-400">
                        <span>{isOwn ? "You" : counterpartName}</span>
                        <span>{new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                      <p>{message.content}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4 rounded-[28px] border border-white/10 bg-[#0b0f18] p-5">
        {status ? (
          <div className="rounded-3xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {status}
          </div>
        ) : null}
        <textarea
          value={newMessage}
          onChange={(event) => setNewMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSend();
            }
          }}
          rows={4}
          className="w-full resize-none rounded-3xl border border-white/10 bg-[#0a0d14] px-4 py-3 text-white outline-none focus:border-violet-400"
          placeholder={`Write a message to ${sellerName}...`}
        />
        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="secondary" onClick={loadMessages} disabled={isLoading || isSending}>
            Refresh
          </Button>
          <Button type="button" variant="primary" onClick={handleSend} disabled={isSending || !newMessage.trim()}>
            {isSending ? "Sending…" : "Send message"}
          </Button>
        </div>
      </div>
    </div>
  );
};
