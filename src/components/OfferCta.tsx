"use client";

import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/app/actions";
import { claimEvent, getSessionId, getSource } from "@/lib/client-session";
import { SignupForm } from "./SignupForm";

export function OfferCta({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const [open, setOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!open) return;
    const heading = headingRef.current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [open]);

  function handleClick() {
    const source = getSource();
    const sessionId = getSessionId();
    if (claimEvent("cta_click")) {
      trackEvent({ event: "cta_click", source, sessionId }).catch(() => {});
    }
    setOpen(true);
  }

  if (!open) {
    return (
      <button type="button" onClick={handleClick} className="btn-primary mt-6 w-full">
        Get my plan, GH¢5/week
      </button>
    );
  }

  return (
    <section
      aria-labelledby="launch-heading"
      className="mt-6 scroll-mt-4 rounded-2xl border-2 border-green bg-cream p-5"
    >
      <h3
        id="launch-heading"
        ref={headingRef}
        tabIndex={-1}
        className="font-display text-2xl leading-tight text-green"
      >
        ChopPlan is launching soon!
      </h3>
      <p className="mt-3">
        Thanks for your interest. We haven&apos;t launched yet, so you haven&apos;t been charged
        anything. Leave your WhatsApp number or email and your first plan is free when we launch.
      </p>
      <SignupForm turnstileSiteKey={turnstileSiteKey} />
    </section>
  );
}
