"use client";

import {
  AtSign,
  Check,
  Globe,
  Link2,
  MessageCircle,
  Send,
  Share2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SITE_NAME, toAbsoluteHttpsUrl } from "@/core/seo/metadata";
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

  const safeUrl = toAbsoluteHttpsUrl(url);
  const shortDescription = description?.trim();
  const whatsappMessage = shortDescription
    ? `${title}\n\n${shortDescription}\n\n${safeUrl}`
    : `${title}\n\n${safeUrl}`;
  const socialText = shortDescription
    ? `${title} — ${shortDescription} | ${SITE_NAME}`
    : `${title} | ${SITE_NAME}`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(safeUrl)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(safeUrl)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(safeUrl)}&text=${encodeURIComponent(socialText)}`;

  const handleCopyLink = async () => {
    let success = false;
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      try {
        await navigator.clipboard.writeText(safeUrl);
        success = true;
      } catch {
        success = copyWithFallback(safeUrl);
      }
    } else {
      success = copyWithFallback(safeUrl);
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
        url: safeUrl,
      });
    } catch {
      // Pengguna membatalkan dialog share atau browser menolak
    }
  };

  const shareOutlineClass =
    "h-8 w-8 border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50 hover:text-[#0f5c3a] focus:ring-0 focus:ring-offset-0 focus-visible:ring-2 focus-visible:ring-emerald-500";

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {label ? (
        <span className="inline-flex items-center gap-1.5 pr-1 text-xs font-semibold text-slate-600">
          <Share2 size={13} className="text-emerald-700" aria-hidden="true" />
          {label}
        </span>
      ) : null}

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
            size={14}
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
          <Globe size={14} className="text-slate-600" aria-hidden="true" />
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
          <AtSign size={14} className="text-slate-600" aria-hidden="true" />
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
          <Send size={14} className="text-slate-600" aria-hidden="true" />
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
            ? "h-8 w-8 focus:ring-0 focus:ring-offset-0 focus-visible:ring-2 focus-visible:ring-emerald-500"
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
