export const MAX_CONTACT_LENGTH = 120;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Digits with optional leading +, spaces, dashes or brackets, e.g.
// "024 123 4567", "+233 24 123 4567", "(024) 123-4567".
const PHONE_PATTERN = /^\+?[0-9\s\-()]+$/;

/** True for something that looks like an email or a WhatsApp/phone number. */
export function isValidContact(raw: string): boolean {
  const value = raw.trim();
  if (!value || value.length > MAX_CONTACT_LENGTH) return false;
  if (value.includes("@")) return EMAIL_PATTERN.test(value);
  if (!PHONE_PATTERN.test(value)) return false;
  const digits = value.replace(/\D/g, "").length;
  return digits >= 9 && digits <= 15;
}

export const BUDGET_BANDS = [
  { value: "under-100", label: "Under GH¢100" },
  { value: "100-150", label: "GH¢100–150" },
  { value: "150-200", label: "GH¢150–200" },
  { value: "over-200", label: "Over GH¢200" },
] as const;

export type BudgetBand = (typeof BUDGET_BANDS)[number]["value"];
