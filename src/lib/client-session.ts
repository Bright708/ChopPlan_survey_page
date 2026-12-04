// Browser-only helpers for the anonymous session id, ?from= source and
// per-session event limits. Everything lives in sessionStorage; if storage is
// blocked we fall back to memory so the page keeps working.
import { canRecord, isValidSessionId, parseCounts, withRecorded, type LimitedEvent } from "./session";
import { sanitiseSource } from "./source";

const KEYS = { id: "cp_sid", source: "cp_src", counts: "cp_counts" } as const;
const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    memory.set(key, value);
  }
}

function randomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
}

export function getSessionId(): string {
  const existing = read(KEYS.id);
  if (isValidSessionId(existing)) return existing;
  const id = randomId();
  write(KEYS.id, id);
  return id;
}

/** A ?from= in the URL wins; otherwise the one saved for this session. */
export function getSource(): string {
  const fromUrl = new URLSearchParams(window.location.search).get("from");
  if (fromUrl !== null) {
    const source = sanitiseSource(fromUrl);
    write(KEYS.source, source);
    return source;
  }
  return sanitiseSource(read(KEYS.source));
}

/** True (and counted) if this session may still record `event`. */
export function claimEvent(event: LimitedEvent): boolean {
  const counts = parseCounts(read(KEYS.counts));
  if (!canRecord(counts, event)) return false;
  write(KEYS.counts, JSON.stringify(withRecorded(counts, event)));
  return true;
}
