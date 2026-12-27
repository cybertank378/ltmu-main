"use client";

import { Check, Link2, MessageCircle, Send, Share2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/shared-ui/components/Button";

export interface ShareButtonsProps {
  readonly title: string;
  readonly url: string;
  readonly description?: string;
  readonly label?: string;
}

function copyWithFallback(text: string): boolean {
  if (typeof document === "undefined") {
    return false;
  }
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 fill-current"
      aria-hidden="true"
    >
      <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22h3.4z" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 fill-current"
      aria-hidden="true"
    >
      <path d="M18.9 2H22l-6.8 7.8L23 22h-6.1l-4.8-6.4L6.4 22H3.3l7.3-8.4L1 2h6.3l4.3 5.8L18.9 2zm-1.1 18.2h1.7L6.3 3.7H4.5l13.3 16.5z" />
    </svg>
  );
}

export function ShareButtons({
  title,
  url,
  description,
  label = "Bagikan:",
}: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const shortDescription = description?.trim();
  const whatsappMessage = shortDescription
    ? `${title}\n\n${shortDescription}\n\n${url}`
    : `${title}\n\n${url}`;
  const socialText = shortDescription
    ? `${title} — ${shortDescription}`
    : title;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(socialText)}`;

  const handleCopyLink = async () => {
    let success = false;
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      try {
        await navigator.clipboard.writeText(url);
        success = true;
      } catch {
        success = copyWithFallback(url);
      }
    } else {
      success = copyWithFallback(url);
    }

    if (!success) {
      return;
    }

    setCopied(true);
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleNativeShare = async () => {
    if (
      typeof navigator === "undefined" ||
      typeof navigator.share !== "function"
    ) {
      return;
    }
    try {
      await navigator.share({
        title,
        text: shortDescription || title,
        url,
      });
    } catch {
      // Pengguna membatalkan dialog share atau browser menolak
    }
  };

  const shareOutlineClass =
    "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-[#0f5c3a] focus:ring-0 focus:ring-offset-0 focus-visible:ring-2 focus-visible:ring-emerald-500";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-semibold text-slate-600">
        <Share2 size={13} className="text-emerald-700" aria-hidden="true" />
        {label}
      </span>

      <Button
        asChild
        iconOnly
        shape="circle"
        variant="outline"
        color="secondary"
        size="sm"
        className={shareOutlineClass}
      >
        <Link
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Bagikan ke WhatsApp"
          title="Bagikan ke WhatsApp"
        >
          <MessageCircle
            size={15}
            className="text-emerald-600"
            aria-hidden="true"
          />
        </Link>
      </Button>

      <Button
        asChild
        iconOnly
        shape="circle"
        variant="outline"
        color="secondary"
        size="sm"
        className={shareOutlineClass}
      >
        <Link
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Bagikan ke Facebook"
          title="Bagikan ke Facebook"
        >
          <FacebookIcon />
        </Link>
      </Button>

      <Button
        asChild
        iconOnly
        shape="circle"
        variant="outline"
        color="secondary"
        size="sm"
        className={shareOutlineClass}
      >
        <Link
          href={xUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Bagikan ke X"
          title="Bagikan ke X"
        >
          <XIcon />
        </Link>
      </Button>

      <Button
        asChild
        iconOnly
        shape="circle"
        variant="outline"
        color="secondary"
        size="sm"
        className={shareOutlineClass}
      >
        <Link
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Bagikan ke Telegram"
          title="Bagikan ke Telegram"
        >
          <Send size={15} className="text-slate-600" aria-hidden="true" />
        </Link>
      </Button>

      <Button
        type="button"
        iconOnly
        shape="circle"
        variant={copied ? "filled" : "outline"}
        color={copied ? "primary" : "secondary"}
        size="sm"
        leftIcon={copied ? Check : Link2}
        onClick={handleCopyLink}
        aria-label={copied ? "Tautan tersalin" : "Salin tautan artikel"}
        title={copied ? "Tersalin!" : "Salin tautan"}
        className={
          copied
            ? "focus:ring-0 focus:ring-offset-0 focus-visible:ring-2 focus-visible:ring-emerald-500"
            : shareOutlineClass
        }
      />

      {copied ? (
        <output className="text-xs font-medium text-emerald-700">
          Tersalin!
        </output>
      ) : null}

      {canNativeShare ? (
        <Button
          type="button"
          iconOnly
          shape="circle"
          variant="outline"
          color="secondary"
          size="sm"
          leftIcon={Share2}
          onClick={handleNativeShare}
          aria-label="Bagikan melalui menu perangkat"
          title="Bagikan lainnya"
          className={`${shareOutlineClass} sm:hidden`}
        />
      ) : null}
    </div>
  );
}
