"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Phone, MessageCircle, Mail } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_PHONE_E164, WHATSAPP_URL } from "@/lib/identity";

/**
 * MobileStickyContactBar — One-tap Call / WhatsApp / Email bar pinned to the bottom on mobile.
 */
export function MobileStickyContactBar() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden glass border-t border-border/60 shadow-2xl px-3 py-2"
      role="navigation"
      aria-label="Quick contact actions"
    >
      <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
        <a
          href={`tel:${CONTACT_PHONE_E164}`}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-secondary/70 hover:bg-secondary text-foreground text-xs font-bold transition-colors"
          aria-label="Call Mohammed Khizer Shaikh"
        >
          <Phone className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
          <span>Call</span>
        </a>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-xs font-bold transition-colors"
          aria-label="Message Mohammed Khizer Shaikh on WhatsApp"
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-sm hover:opacity-90 transition-opacity"
          aria-label="Email Mohammed Khizer Shaikh"
        >
          <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Email</span>
        </a>
      </div>
    </div>
  );
}

