"use client";

import { useEffect } from "react";
import { trackEvent } from "@/app/actions";
import { claimEvent, getSessionId, getSource } from "@/lib/client-session";

/** Sends one anonymous page_view per browser session. Renders nothing. */
export function PageViewTracker() {
  useEffect(() => {
    const source = getSource(); // also saves ?from= for later events
    const sessionId = getSessionId();
    if (claimEvent("page_view")) {
      trackEvent({ event: "page_view", source, sessionId }).catch(() => {});
    }
  }, []);
  return null;
}
