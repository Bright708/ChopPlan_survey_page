"use server";

import { z } from "zod";
import { BUDGET_BANDS, isValidContact, MAX_CONTACT_LENGTH } from "@/lib/contact";
import { isValidSessionId } from "@/lib/session";
import { sanitiseSource } from "@/lib/source";
import { getSupabase } from "@/lib/supabase";
import { verifyTurnstile } from "@/lib/turnstile";

const sourceField = z.unknown().transform(sanitiseSource);
const sessionField = z.string().refine(isValidSessionId);

const eventSchema = z.object({
  event: z.enum(["page_view", "cta_click"]),
  source: sourceField,
  sessionId: sessionField,
});

/** Record an anonymous page_view or cta_click. Never throws to the client. */
export async function trackEvent(input: unknown): Promise<void> {
  const parsed = eventSchema.safeParse(input);
  if (!parsed.success) return;
  const supabase = getSupabase();
  if (!supabase) return;

  const { event, source, sessionId } = parsed.data;
  const { error } = await supabase
    .from("events")
    .insert({ event, source, session_id: sessionId });
  if (error) console.error("[chopplan] event insert failed:", error.message);
}

export type SignupState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: { contact?: string; consent?: string };
};

const budgetValues = BUDGET_BANDS.map((b) => b.value) as [string, ...string[]];

const signupSchema = z.object({
  contact: z
    .string()
    .trim()
    .min(1, "Please enter your WhatsApp number or email.")
    .max(MAX_CONTACT_LENGTH, "That's too long (max 120 characters).")
    .refine(isValidContact, "Please enter a valid WhatsApp number or email."),
  budgetBand: z
    .union([z.enum(budgetValues), z.literal("")])
    .optional()
    .transform((v) => v || null),
  consent: z.literal("on", { error: "Please tick the box so we can contact you." }),
  source: sourceField,
  sessionId: z.string().optional(),
  turnstileToken: z.string().max(4096).optional(),
});

function field(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  return typeof value === "string" ? value : undefined;
}

export async function signUp(_prev: SignupState, formData: FormData): Promise<SignupState> {
  const parsed = signupSchema.safeParse({
    contact: field(formData, "contact") ?? "",
    budgetBand: field(formData, "budgetBand"),
    consent: field(formData, "consent"),
    source: field(formData, "source"),
    sessionId: field(formData, "sessionId"),
    turnstileToken: field(formData, "cf-turnstile-response"),
  });

  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors;
    return {
      status: "error",
      message: "Please check the form and try again.",
      fieldErrors: { contact: errors.contact?.[0], consent: errors.consent?.[0] },
    };
  }

  const { contact, budgetBand, source, sessionId, turnstileToken } = parsed.data;

  if (!(await verifyTurnstile(turnstileToken ?? ""))) {
    return {
      status: "error",
      message: "We couldn't confirm you're not a robot. Please wait for the check to finish and try again.",
    };
  }

  const supabase = getSupabase();
  if (!supabase) return { status: "success" };

  const { error } = await supabase
    .from("signups")
    .insert({ contact, budget_band: budgetBand, source, consent: true });
  if (error) {
    console.error("[chopplan] signup insert failed:", error.message);
    return { status: "error", message: "Something went wrong on our side. Please try again." };
  }

  if (isValidSessionId(sessionId)) {
    const { error: eventError } = await supabase
      .from("events")
      .insert({ event: "signup", source, session_id: sessionId });
    if (eventError) console.error("[chopplan] signup event insert failed:", eventError.message);
  }

  return { status: "success" };
}
