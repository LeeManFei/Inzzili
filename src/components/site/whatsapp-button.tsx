import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/content";
import { cn } from "@/lib/utils";

type Props = {
  number: string;
  text?: string;
  label: string;
  variant?: "brass" | "outline" | "green";
  size?: "md" | "lg";
  className?: string;
};

/** Opens WhatsApp with an optional pre-filled message. */
export function WhatsAppButton({ number, text, label, variant = "brass", size = "md", className }: Props) {
  return (
    <a
      href={whatsappLink(number, text)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors",
        size === "lg" ? "h-12 px-6 text-base" : "h-10 px-4 text-sm",
        variant === "brass" && "bg-brass text-black hover:bg-[#b8871a]",
        variant === "green" && "bg-whatsapp text-white hover:bg-[#1a8a4a]",
        variant === "outline" && "border border-black/80 bg-white text-black hover:bg-brass-wash",
        className,
      )}
    >
      <MessageCircle className="size-[1.15em]" aria-hidden="true" />
      {label}
    </a>
  );
}

/** Round button fixed to the bottom-right corner on public pages. */
export function FloatingWhatsApp({ number, label }: { number: string; label: string }) {
  return (
    <a
      href={whatsappLink(number)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="fixed right-4 bottom-4 z-40 inline-flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-lg shadow-black/20 transition-transform hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="size-7" aria-hidden="true" />
    </a>
  );
}
