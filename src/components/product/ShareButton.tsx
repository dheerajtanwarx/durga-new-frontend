"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/** Native share where available, clipboard copy as a fallback. */
export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title, text: `Take a look at the ${title} from Durga Jewellery`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* user dismissed the sheet */
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 px-3 py-1.5 text-[0.78rem] font-medium text-charcoal-soft transition-colors hover:border-burgundy hover:text-burgundy"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Share2 className="h-3.5 w-3.5" />}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
