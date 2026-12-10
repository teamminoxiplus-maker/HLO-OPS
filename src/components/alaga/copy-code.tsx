"use client";

import { useState } from "react";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the code is still visible to type in.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-3 rounded-full border-2 border-dashed border-mxa-gold bg-mxa-navy/40 px-5 py-2.5 font-mono text-lg font-bold tracking-wider text-mxa-gold-light transition hover:bg-mxa-navy/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mxa-gold"
      aria-label={`Copy code ${code}`}
    >
      {code}
      <span className="rounded-full bg-mxa-gold px-3 py-0.5 font-sans text-xs font-bold tracking-normal text-mxa-navy">
        {copied ? "Copied!" : "Copy"}
      </span>
    </button>
  );
}
