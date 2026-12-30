"use client";

import {
  AlertCircle,
  CheckCheck,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/shared-ui/components/Button";

interface FloatingWhatsAppProps {
  readonly phoneNumber: string;
  readonly greeting?: string | null;
}

type ChatSender = "USER" | "ADMIN";
type ChatDeliveryStatus = "sent" | "failed";

interface ChatBubbleMessage {
  readonly id: string;
  readonly sender: ChatSender;
  readonly text: string;
  readonly createdAt: string;
  readonly status?: ChatDeliveryStatus;
}

interface StoredChatSession {
  readonly sessionId: string;
  readonly shortCode?: string;
  readonly name: string;
  readonly phone: string;
  readonly messages: readonly ChatBubbleMessage[];
}

interface SendApiResponse {
  readonly success?: boolean;
  readonly sessionId?: string;
  readonly shortCode?: string;
  readonly message?: {
    readonly id?: string;
    readonly sender?: ChatSender;
    readonly text?: string;
    readonly createdAt?: string;
  };
  readonly error?: {
    readonly message?: string;
  };
}

interface MessagesApiResponse {
  readonly success?: boolean;
  readonly status?: "OPEN" | "CLOSED";
  readonly messages?: readonly {
    readonly id: string;
    readonly sender: ChatSender;
    readonly text: string;
    readonly createdAt: string;
  }[];
}

const STORAGE_KEY = "ltmnu_wa_chat_session_v2";
const POLL_INTERVAL_MS = 3_500;

function isChatBubbleMessage(value: unknown): value is ChatBubbleMessage {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    (record.sender === "USER" || record.sender === "ADMIN") &&
    typeof record.text === "string" &&
    typeof record.createdAt === "string"
  );
}

function loadStoredSession(): StoredChatSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }
    const record = parsed as Record<string, unknown>;
    if (
      typeof record.sessionId !== "string" ||
      typeof record.name !== "string" ||
      typeof record.phone !== "string" ||
      !Array.isArray(record.messages)
    ) {
      return null;
    }
    if (
      !record.sessionId.trim() ||
      !record.name.trim() ||
      !record.phone.trim()
    ) {
      return null;
    }
    return {
      sessionId: record.sessionId,
      shortCode:
        typeof record.shortCode === "string" ? record.shortCode : undefined,
      name: record.name,
      phone: record.phone,
      messages: record.messages.filter(isChatBubbleMessage),
    };
  } catch {
    return null;
  }
}

function saveStoredSession(session: StoredChatSession): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Abaikan jika storage penuh atau diblokir browser
  }
}

function clearStoredSession(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan jika storage diblokir browser
  }
}

function formatMessageTime(isoOrText: string): string {
  const parsed = new Date(isoOrText);
  if (Number.isNaN(parsed.getTime())) {
    return isoOrText;
  }
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function mergeMessages(
  local: readonly ChatBubbleMessage[],
  remote: readonly ChatBubbleMessage[],
): readonly ChatBubbleMessage[] {
  const byId = new Map<string, ChatBubbleMessage>();
  for (const item of remote) {
    byId.set(item.id, { ...item, status: "sent" });
  }
  for (const item of local) {
    if (item.status === "failed" && !byId.has(item.id)) {
      byId.set(item.id, item);
    } else if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }
  return Array.from(byId.values()).sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );
}

async function sendChatRequest(payload: {
  readonly sessionId?: string;
  readonly name: string;
  readonly phone: string;
  readonly message: string;
}): Promise<{
  readonly ok: boolean;
  readonly sessionId?: string;
  readonly shortCode?: string;
  readonly savedMessage?: ChatBubbleMessage;
  readonly errorMessage?: string;
}> {
  try {
    const response = await fetch("/api/whatsapp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = (await response
      .json()
      .catch(() => null)) as SendApiResponse | null;

    if (!response.ok || !data?.success) {
      return {
        ok: false,
        errorMessage:
          data?.error?.message ??
          `Gagal mengirim pesan (HTTP ${response.status}). Silakan coba beberapa saat lagi.`,
      };
    }

    const msg = data.message;
    const savedMessage: ChatBubbleMessage | undefined =
      msg &&
      typeof msg.id === "string" &&
      typeof msg.text === "string" &&
      typeof msg.createdAt === "string"
        ? {
            id: msg.id,
            sender: msg.sender ?? "USER",
            text: msg.text,
            createdAt: msg.createdAt,
            status: "sent",
          }
        : undefined;

    return {
      ok: true,
      sessionId: data.sessionId,
      shortCode: data.shortCode,
      savedMessage,
    };
  } catch {
    return {
      ok: false,
      errorMessage: "Koneksi bermasalah. Silakan coba beberapa saat lagi.",
    };
  }
}

export function FloatingWhatsApp({
  phoneNumber,
  greeting,
}: FloatingWhatsAppProps) {
  const digits = phoneNumber.replace(/[^0-9]/g, "");
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState<StoredChatSession | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isClosed, setIsClosed] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const lastCountRef = useRef(0);

  useEffect(() => {
    const restored = loadStoredSession();
    if (restored) {
      setSession(restored);
    }
  }, []);

  useEffect(() => {
    if (!isOpen || !session?.sessionId || isClosed) {
      return;
    }

    let cancelled = false;
    const activeSessionId = session.sessionId;

    const pollMessages = async () => {
      try {
        const response = await fetch(
          `/api/whatsapp/messages?sessionId=${encodeURIComponent(activeSessionId)}`,
          { cache: "no-store" },
        );
        if (!response.ok || cancelled) {
          return;
        }
        const data = (await response
          .json()
          .catch(() => null)) as MessagesApiResponse | null;
        if (!data?.success || !Array.isArray(data.messages) || cancelled) {
          return;
        }

        const remoteMessages: readonly ChatBubbleMessage[] = data.messages.map(
          (item) => ({
            id: item.id,
            sender: item.sender,
            text: item.text,
            createdAt: item.createdAt,
            status: "sent",
          }),
        );

        if (data.status === "CLOSED") {
          setIsClosed(true);
        }

        setSession((prev) => {
          if (!prev || prev.sessionId !== activeSessionId) {
            return prev;
          }
          const merged = mergeMessages(prev.messages, remoteMessages);
          if (merged.length === prev.messages.length) {
            const changed = merged.some(
              (m, idx) => m.id !== prev.messages[idx]?.id,
            );
            if (!changed) {
              return prev;
            }
          }
          const updated: StoredChatSession = { ...prev, messages: merged };
          saveStoredSession(updated);
          return updated;
        });
      } catch {
        // Polling gagal sementara — abaikan sampai siklus berikutnya
      }
    };

    void pollMessages();
    const timer = window.setInterval(() => {
      void pollMessages();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [isOpen, session?.sessionId, isClosed]);

  useEffect(() => {
    if (!isOpen || !session) {
      return;
    }
    if (session.messages.length !== lastCountRef.current) {
      lastCountRef.current = session.messages.length;
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, session]);

  if (!digits) {
    return null;
  }

  const updateSession = (next: StoredChatSession) => {
    setSession(next);
    saveStoredSession(next);
  };

  const handleInitialSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorText(null);

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedPhone || !trimmedMessage) {
      return;
    }

    setIsSubmitting(true);
    const result = await sendChatRequest({
      name: trimmedName,
      phone: trimmedPhone,
      message: trimmedMessage,
    });
    setIsSubmitting(false);

    if (!result.ok || !result.sessionId) {
      setErrorText(result.errorMessage ?? "Gagal mengirim pesan.");
      return;
    }

    const firstMessage: ChatBubbleMessage = result.savedMessage ?? {
      id: `local-${Date.now()}`,
      sender: "USER",
      text: trimmedMessage,
      createdAt: new Date().toISOString(),
      status: "sent",
    };

    updateSession({
      sessionId: result.sessionId,
      shortCode: result.shortCode,
      name: trimmedName,
      phone: trimmedPhone,
      messages: [firstMessage],
    });
    setMessage("");
  };

  const sendFollowUpMessage = async () => {
    if (!session || isSubmitting) {
      return;
    }

    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      return;
    }

    setErrorText(null);
    setIsSubmitting(true);
    const result = await sendChatRequest({
      sessionId: session.sessionId,
      name: session.name,
      phone: session.phone,
      message: trimmedMessage,
    });
    setIsSubmitting(false);

    const newMessage: ChatBubbleMessage = result.ok
      ? (result.savedMessage ?? {
          id: `local-${Date.now()}`,
          sender: "USER",
          text: trimmedMessage,
          createdAt: new Date().toISOString(),
          status: "sent",
        })
      : {
          id: `failed-${Date.now()}`,
          sender: "USER",
          text: trimmedMessage,
          createdAt: new Date().toISOString(),
          status: "failed",
        };

    updateSession({
      ...session,
      messages: [...session.messages, newMessage],
    });

    if (result.ok) {
      setMessage("");
    } else {
      setErrorText(result.errorMessage ?? "Gagal mengirim pesan lanjutan.");
    }
  };

  const handleFollowUpSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await sendFollowUpMessage();
  };

  const handleFollowUpKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendFollowUpMessage();
    }
  };

  const handleResetSession = () => {
    if (session?.sessionId && !isClosed) {
      void fetch("/api/whatsapp/close", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.sessionId }),
      }).catch(() => {});
    }
    clearStoredSession();
    lastCountRef.current = 0;
    setIsClosed(false);
    setSession(null);
    setName("");
    setPhone("");
    setMessage("");
    setErrorText(null);
  };

  const greetingText =
    greeting?.trim() ||
    "Assalamu'alaikum, silakan tulis pesan Anda. Tim Sekretariat LTMNU akan segera merespons.";

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-3">
      {isOpen ? (
        <section
          aria-label="Kotak pesan WhatsApp Sekretariat LTMNU"
          className="w-[calc(100vw-2.5rem)] max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between gap-2 bg-emerald-800 px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15">
                <MessageCircle size={16} aria-hidden="true" />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold">
                  WhatsApp Sekretariat
                </p>
                <p className="truncate text-[11px] text-emerald-100">
                  {session
                    ? `${session.name} • #${session.shortCode ?? session.sessionId.slice(0, 6).toUpperCase()}`
                    : "LTMNU Kota Tangerang"}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {session ? (
                <button
                  type="button"
                  onClick={handleResetSession}
                  title="Akhiri sesi & mulai chat baru"
                  aria-label="Selesai dan tutup sesi chat"
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-medium text-emerald-50 transition hover:bg-white/20"
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  <span>{isClosed ? "Chat Baru" : "Selesai"}</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup kotak pesan WhatsApp"
                className="rounded-lg p-1 text-emerald-100 transition hover:bg-white/15 hover:text-white"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </header>

          {session ? (
            <div className="flex flex-col">
              <div className="border-b border-emerald-100 bg-emerald-50/80 px-3.5 py-2 text-[11px] leading-snug text-emerald-900">
                Balasan Sekretariat dari WhatsApp akan tampil otomatis di sini
                setiap beberapa detik.
              </div>

              <div className="max-h-64 space-y-2.5 overflow-y-auto bg-slate-50/70 p-3.5">
                <div className="max-w-[88%] rounded-xl rounded-tl-xs border border-emerald-100 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 shadow-2xs">
                  {greetingText}
                </div>

                {session.messages.map((item) => {
                  const isAdmin = item.sender === "ADMIN";
                  const isSent = item.status !== "failed";

                  if (isAdmin) {
                    return (
                      <div key={item.id} className="flex justify-start">
                        <div className="max-w-[85%] rounded-xl rounded-tl-xs border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-900 shadow-2xs">
                          <p className="mb-0.5 text-[10px] font-semibold text-emerald-800">
                            Sekretariat LTMNU
                          </p>
                          <p className="whitespace-pre-wrap break-words leading-relaxed">
                            {item.text}
                          </p>
                          <p className="mt-1 text-right text-[10px] text-slate-400">
                            {formatMessageTime(item.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={item.id} className="flex justify-end">
                      <div
                        className={
                          isSent
                            ? "max-w-[85%] rounded-xl rounded-tr-xs bg-emerald-700 px-3 py-2 text-xs text-white shadow-2xs"
                            : "max-w-[85%] rounded-xl rounded-tr-xs border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-900"
                        }
                      >
                        <p className="whitespace-pre-wrap break-words leading-relaxed">
                          {item.text}
                        </p>
                        <div
                          className={
                            isSent
                              ? "mt-1 flex items-center justify-end gap-1 text-[10px] text-emerald-100"
                              : "mt-1 flex items-center justify-end gap-1 text-[10px] text-red-700"
                          }
                        >
                          <span>{formatMessageTime(item.createdAt)}</span>
                          {isSent ? (
                            <>
                              <CheckCheck size={12} aria-hidden="true" />
                              <span>Terkirim</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle size={12} aria-hidden="true" />
                              <span>Gagal</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="border-t border-slate-200 bg-white p-3">
                {isClosed ? (
                  <div className="space-y-2 text-center">
                    <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-700">
                      Sesi chat ini telah ditutup. Silakan mulai chat baru jika
                      ada pertanyaan lain.
                    </p>
                    <Button
                      type="button"
                      variant="filled"
                      color="primary"
                      size="sm"
                      fullWidth
                      leftIcon={RotateCcw}
                      onClick={handleResetSession}
                    >
                      Mulai Chat Baru
                    </Button>
                  </div>
                ) : (
                  <>
                    {errorText ? (
                      <p
                        role="alert"
                        className="mb-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700"
                      >
                        {errorText}
                      </p>
                    ) : null}

                    <form
                      onSubmit={handleFollowUpSubmit}
                      className="flex items-end gap-2"
                    >
                      <textarea
                        rows={1}
                        maxLength={1500}
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        onKeyDown={handleFollowUpKeyDown}
                        placeholder="Tulis pesan lanjutan..."
                        aria-label="Tulis pesan lanjutan"
                        disabled={isSubmitting}
                        className="max-h-24 min-h-9 flex-1 resize-none rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
                      />
                      <Button
                        type="submit"
                        variant="filled"
                        color="primary"
                        size="sm"
                        loading={isSubmitting}
                        disabled={!message.trim() || isSubmitting}
                        leftIcon={Send}
                        aria-label="Kirim pesan lanjutan"
                        className="h-9 shrink-0"
                      >
                        Kirim
                      </Button>
                    </form>
                    <p className="mt-1.5 text-[10px] text-slate-400">
                      Enter untuk kirim • Shift+Enter untuk baris baru
                    </p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3 p-4">
              <p className="rounded-xl rounded-tl-xs border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-xs leading-relaxed text-emerald-950">
                {greetingText}
              </p>

              <form onSubmit={handleInitialSubmit} className="space-y-2.5">
                <div>
                  <label
                    htmlFor="wa-chat-name"
                    className="mb-1 block text-[11px] font-semibold text-slate-700"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="wa-chat-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Contoh: Ahmad Fauzi"
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="wa-chat-phone"
                    className="mb-1 block text-[11px] font-semibold text-slate-700"
                  >
                    Nomor WhatsApp Anda
                  </label>
                  <input
                    id="wa-chat-phone"
                    type="tel"
                    required
                    minLength={8}
                    maxLength={25}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="0812xxxxxxxx"
                    disabled={isSubmitting}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="wa-chat-message"
                    className="mb-1 block text-[11px] font-semibold text-slate-700"
                  >
                    Pesan
                  </label>
                  <textarea
                    id="wa-chat-message"
                    rows={3}
                    required
                    minLength={1}
                    maxLength={1500}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Tulis pertanyaan atau keperluan Anda..."
                    disabled={isSubmitting}
                    className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
                  />
                </div>

                {errorText ? (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                  >
                    {errorText}
                  </p>
                ) : null}

                <Button
                  type="submit"
                  variant="filled"
                  color="primary"
                  size="sm"
                  fullWidth
                  loading={isSubmitting}
                  leftIcon={Send}
                >
                  {isSubmitting ? "Mengirim..." : "Kirim Pesan"}
                </Button>
              </form>
            </div>
          )}
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label="Hubungi Sekretariat LTMNU melalui WhatsApp"
        className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-3 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
      >
        {isOpen ? (
          <X size={18} aria-hidden="true" />
        ) : (
          <MessageCircle size={18} aria-hidden="true" />
        )}
        <span className="hidden sm:inline">
          {isOpen ? "Tutup Chat" : "WhatsApp Sekretariat"}
        </span>
      </button>
    </div>
  );
}
