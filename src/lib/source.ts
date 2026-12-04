export const DEFAULT_SOURCE = "direct";
export const MAX_SOURCE_LENGTH = 40;

/**
 * Turn a raw `?from=` value into a safe source label: lowercase letters,
 * numbers and dashes only, at most 40 characters. Anything else (missing,
 * empty, or nothing valid left after cleaning) becomes "direct".
 */
export function sanitiseSource(raw: unknown): string {
  if (typeof raw !== "string") return DEFAULT_SOURCE;
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, MAX_SOURCE_LENGTH);
  return cleaned || DEFAULT_SOURCE;
}
