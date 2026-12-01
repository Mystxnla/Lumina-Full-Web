import { useEffect, useRef, useState, type FormEvent } from "react";
import { FourStar, IconClose } from "@/lumina-ui";
import { api } from "../api";
import type { ChatMessage } from "../types";

type UiMessage = ChatMessage & {
  id: string;
  inScope?: boolean;
};

const QUICK_PROMPTS = [
  "Gimana cara kerja X-Ray Kesalahan?",
  "Cara buka tahap Review di bab?",
  "Tips naikin skor Penalaran Umum",
  "Bagaimana sistem XP & bintang?",
];

const WELCOME_MSG: UiMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Halo! Aku Asisten Lumina. Kamu bisa tanya seputar fitur Lumina, strategi & materi UTBK/SNBT, atau info kampus tujuanmu.",
  inScope: true,
};

function IconChat({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.7-.3-3.9-.9L3 21l1.4-5.1A8.5 8.5 0 1 1 21 12Z" />
    </svg>
  );
}

function IconSend({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M22 2 11 13M22 2l-7 20-4-9-9-4Z" />
    </svg>
  );
}

/** Floating chatbot Lumina di halaman aplikasi siswa (otomatis tidak tampil di layar ujian). */
export function LuminaChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([WELCOME_MSG]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: "smooth" });
    inputRef.current?.focus();
  }, [open, messages, busy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || busy) return;

    setError(null);
    const userMsg: UiMessage = { id: `u-${Date.now()}`, role: "user", content: text };
    const history: ChatMessage[] = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setBusy(true);

    try {
      const res = await api.chat(text, history);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: res.reply,
          inScope: res.inScope,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghubungi Asisten Lumina.");
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const resetChat = () => {
    setMessages([WELCOME_MSG]);
    setError(null);
  };

  return (
    <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      {open && (
        <section
          aria-label="Asisten Lumina"
          className="mb-3 flex h-[min(74svh,520px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl border border-[#d8c9a3] bg-[#f8f6f1] shadow-2xl"
          style={{
            fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
          }}
        >
          {/* Header */}
          <header className="flex items-center justify-between gap-3 bg-[#0e142d] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-white/10 text-[#ffd780]">
                <FourStar size={14} />
              </span>
              <div>
                <p className="font-display text-sm leading-tight text-white">Asisten Lumina</p>
                <p className="text-xs text-sky-100/70">Khusus seputar Lumina & UTBK</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={resetChat}
                  className="rounded-lg px-2 py-1 text-xs text-sky-100/75 transition hover:bg-white/10 hover:text-white"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup obrolan"
                className="grid size-8 place-items-center rounded-lg text-sky-100/80 transition hover:bg-white/10 hover:text-white"
              >
                <IconClose className="size-4" />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div key={m.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? "rounded-br-sm bg-[#0e142d] text-white"
                        : m.inScope === false
                          ? "rounded-bl-sm border border-[#e6d7b8] bg-[#fbf5e6] text-[#55472a]"
                          : "rounded-bl-sm border border-[#e6e0d4] bg-white text-[#1f2636]"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              );
            })}

            {messages.length === 1 && !busy && (
              <div className="pt-1">
                <p className="mb-2 text-xs font-medium text-[#6b7385]">Contoh pertanyaan:</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="rounded-full border border-[#ddd6c7] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#3b4255] transition hover:border-[#b08635] hover:bg-[#faf6ec]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {busy && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm border border-[#e6e0d4] bg-white px-3.5 py-2.5 text-xs text-[#6b7385]">
                  Mengetik jawaban...
                </div>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-lg bg-[#fdf2f1] px-3 py-2 text-xs text-[#b43c35]">
                {error}
              </p>
            )}
            <div ref={endRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-t border-[#e6e0d4] bg-white px-3 py-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              maxLength={400}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya seputar Lumina atau UTBK..."
              disabled={busy}
              className="h-9 flex-1 rounded-lg border border-[#ddd6c7] bg-[#f8f6f1] px-3 text-sm text-[#1f2636] outline-none placeholder:text-[#8d94a3] focus:border-[#0e142d] focus:bg-white disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || busy}
              aria-label="Kirim pesan"
              className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#0e142d] text-[#ffd780] transition hover:bg-[#1a244c] disabled:opacity-40"
            >
              <IconSend className="size-4" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Trigger Button (tekstur PillNav murni CSS agar ringan) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Tutup Asisten Lumina" : "Buka Asisten Lumina"}
        className="group relative isolate ml-auto inline-flex h-11 items-center rounded-full bg-[#0d1534] p-[4px] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.18),0_14px_30px_-14px_rgba(0,0,0,0.8)] transition-transform duration-200 active:scale-[0.97]"
      >
        <span className="relative isolate inline-flex h-full items-center gap-2 overflow-hidden rounded-full bg-[linear-gradient(180deg,#1b2859_0%,#111a3e_100%)] px-4 font-display text-sm text-[#f4efe5] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors duration-300 group-hover:text-[#111834]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-full left-1/2 -z-10 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-[#ffd780] transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100"
          />
          <FourStar size={16} className="relative z-10 shrink-0" />
          <span className="relative z-10">{open ? "Tutup" : "Tanya Lumina"}</span>
        </span>
      </button>
    </div>
  );
}
