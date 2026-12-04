/**
 * Per-session event limits, so refreshes and repeat taps don't inflate counts.
 * The same limits are enforced again in the database (see the migration).
 */
export type LimitedEvent = "page_view" | "cta_click";

export const EVENT_LIMITS: Record<LimitedEvent, number> = {
  page_view: 1,
  cta_click: 3,
};

export type EventCounts = Partial<Record<LimitedEvent, number>>;

export function canRecord(counts: EventCounts, event: LimitedEvent): boolean {
  return (counts[event] ?? 0) < EVENT_LIMITS[event];
}

/** Returns new counts with `event` added once. Does not mutate the input. */
export function withRecorded(counts: EventCounts, event: LimitedEvent): EventCounts {
  return { ...counts, [event]: (counts[event] ?? 0) + 1 };
}

/** Safely read counts saved as JSON in sessionStorage. Bad data → empty. */
export function parseCounts(raw: string | null | undefined): EventCounts {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return {};
    const counts: EventCounts = {};
    for (const key of Object.keys(EVENT_LIMITS) as LimitedEvent[]) {
      const value = (data as Record<string, unknown>)[key];
      if (typeof value === "number" && Number.isInteger(value) && value >= 0) {
        counts[key] = value;
      }
    }
    return counts;
  } catch {
    return {};
  }
}

const SESSION_ID_PATTERN = /^[A-Za-z0-9-]{8,40}$/;

export function isValidSessionId(value: unknown): value is string {
  return typeof value === "string" && SESSION_ID_PATTERN.test(value);
}
