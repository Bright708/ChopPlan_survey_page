"use client";

import { useActionState, useEffect, useRef, useState, startTransition, type FormEvent } from "react";
import { signUp, type SignupState } from "@/app/actions";
import { getSessionId, getSource } from "@/lib/client-session";
import { BUDGET_BANDS, MAX_CONTACT_LENGTH } from "@/lib/contact";
import { loadTurnstile, type TurnstileApi } from "./turnstile";

const initialState: SignupState = { status: "idle" };

export function SignupForm({ turnstileSiteKey }: { turnstileSiteKey?: string }) {
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const api = useRef<TurnstileApi | null>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const [token, setToken] = useState("");
  const [checkFailed, setCheckFailed] = useState(false);
  const [clientError, setClientError] = useState("");

  const [state, dispatch, pending] = useActionState(
    async (prev: SignupState, formData: FormData) => {
      formData.set("source", getSource());
      formData.set("sessionId", getSessionId());
      const result = await signUp(prev, formData);
      if (result.status === "error" && api.current && widgetId.current) {
        api.current.reset(widgetId.current);
        setToken("");
      }
      return result;
    },
    initialState,
  );

  useEffect(() => {
    if (!turnstileSiteKey) return;
    let cancelled = false;
    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !widgetRef.current) return;
        api.current = turnstile;
        widgetId.current = turnstile.render(widgetRef.current, {
          sitekey: turnstileSiteKey,
          size: "flexible",
          theme: "light",
          callback: (t) => {
            setToken(t);
            setCheckFailed(false);
          },
          "expired-callback": () => setToken(""),
          "error-callback": () => {
            setToken("");
            setCheckFailed(true);
          },
        });
      })
      .catch(() => {
        if (!cancelled) setCheckFailed(true);
      });
    return () => {
      cancelled = true;
      if (api.current && widgetId.current) api.current.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [turnstileSiteKey]);

  useEffect(() => {
    if (state.status === "success") successRef.current?.focus();
  }, [state.status]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Submit via onSubmit (not the `action` prop) so React doesn't clear the
    // fields when the server sends back a validation error.
    event.preventDefault();
    if (turnstileSiteKey && !token) {
      setClientError("One moment: we're still checking you're not a robot. Try again in a few seconds.");
      return;
    }
    setClientError("");
    const formData = new FormData(event.currentTarget);
    if (token) formData.set("cf-turnstile-response", token);
    startTransition(() => dispatch(formData));
  }

  if (state.status === "success") {
    return (
      <p
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="mt-5 rounded-2xl bg-green p-4 font-semibold text-white"
      >
        You&apos;re on the list. We&apos;ll message you once when we launch.
      </p>
    );
  }

  const contactError = state.fieldErrors?.contact;
  const consentError = state.fieldErrors?.consent;
  const formError = clientError || (state.status === "error" && !contactError && !consentError ? state.message : "");

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-5">
      <div>
        <label htmlFor="contact" className="block font-semibold">
          WhatsApp number or email
        </label>
        <input
          id="contact"
          name="contact"
          type="text"
          required
          maxLength={MAX_CONTACT_LENGTH}
          autoComplete="email"
          placeholder="024 123 4567 or you@email.com"
          aria-invalid={contactError ? true : undefined}
          aria-describedby={contactError ? "contact-error" : undefined}
          className="field mt-2"
        />
        {contactError && (
          <p id="contact-error" className="mt-2 text-sm font-semibold text-tomato">
            {contactError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="budgetBand" className="block font-semibold">
          Your weekly food budget <span className="font-normal text-grey">(optional)</span>
        </label>
        <select id="budgetBand" name="budgetBand" defaultValue="" className="field mt-2">
          <option value="">Choose one</option>
          {BUDGET_BANDS.map((band) => (
            <option key={band.value} value={band.value}>
              {band.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id="consent"
            name="consent"
            type="checkbox"
            required
            aria-invalid={consentError ? true : undefined}
            aria-describedby={consentError ? "consent-error" : undefined}
            className="mt-0.5 size-6 shrink-0 accent-green"
          />
          <label htmlFor="consent" className="text-[0.95rem] leading-snug">
            I agree to be contacted about ChopPlan&apos;s launch. I can ask to be removed anytime.
          </label>
        </div>
        {consentError && (
          <p id="consent-error" className="mt-2 text-sm font-semibold text-tomato">
            {consentError}
          </p>
        )}
      </div>

      {turnstileSiteKey && (
        <div>
          <div ref={widgetRef} className="min-h-[65px]" />
          {checkFailed && (
            <p className="mt-2 text-sm text-grey">
              The robot check didn&apos;t load. Check your connection and refresh the page.
            </p>
          )}
        </div>
      )}

      {formError && (
        <p role="alert" className="text-sm font-semibold text-tomato">
          {formError}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Sending…" : "Notify me"}
      </button>
    </form>
  );
}
