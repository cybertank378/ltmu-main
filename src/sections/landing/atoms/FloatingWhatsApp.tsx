import { MessageCircle } from "lucide-react";

interface FloatingWhatsAppProps {
  readonly phoneNumber: string;
  readonly greeting?: string | null;
}

export function FloatingWhatsApp({
  phoneNumber,
  greeting,
}: FloatingWhatsAppProps) {
  const digits = phoneNumber.replace(/[^0-9]/g, "");
  if (!digits) {
    return null;
  }

  const textParam = greeting ? `?text=${encodeURIComponent(greeting)}` : "";
  const href = `https://wa.me/${digits}${textParam}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi Sekretariat LTMNU melalui WhatsApp"
      className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-3 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-emerald-800"
    >
      <MessageCircle size={18} aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp Sekretariat</span>
    </a>
  );
}
