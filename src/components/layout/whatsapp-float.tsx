import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/constants";

export function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink("Hi! I'd like some help choosing an outfit.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-12 items-center gap-2 rounded-full bg-[#178a45] px-3.5 text-white shadow-lg transition-all hover:bg-[#12733a] md:bottom-6 md:right-6 md:h-14 md:px-4"
    >
      <MessageCircle className="h-6 w-6" strokeWidth={1.7} />
      <span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-medium opacity-0 transition-all duration-300 group-hover:max-w-40 group-hover:opacity-100 group-focus-visible:max-w-40 group-focus-visible:opacity-100 md:block">
        Chat with us
      </span>
    </a>
  );
}
