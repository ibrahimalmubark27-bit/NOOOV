"use client";

import { useState, useTransition } from "react";
import { subscribeToNewsletter } from "@/lib/actions/storefront";
import { ArrowRightIcon } from "./icons";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="w-full max-w-sm">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(async () => {
            const result = await subscribeToNewsletter(email);
            setOk(result.ok);
            setMessage(result.message);
            if (result.ok) setEmail("");
          });
        }}
        className="flex items-center border border-cream/40"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="JOIN OUR JOURNEY"
          aria-label="Email address"
          className="w-full bg-transparent px-4 py-3 text-[10px] tracking-[0.22em] text-cream uppercase placeholder:text-cream/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          aria-label="Subscribe"
          className="grid h-[42px] w-12 shrink-0 place-items-center bg-cream text-wine transition hover:bg-white disabled:opacity-60"
        >
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </button>
      </form>
      <p
        role="status"
        className={`mt-2 min-h-[14px] text-[10px] tracking-[0.12em] ${
          message ? (ok ? "text-cream/80" : "text-[#e9b7a8]") : "text-transparent"
        }`}
      >
        {message ?? "Subscribe"}
      </p>
    </div>
  );
}
