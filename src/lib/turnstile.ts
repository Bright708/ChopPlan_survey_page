import "server-only";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Verify a Turnstile token with Cloudflare. We don't send the visitor's IP.
 * Without a secret key: allowed in development (with a warning), refused in
 * production so the form can't be spammed by a misconfigured deploy.
 */
export async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[chopplan] TURNSTILE_SECRET_KEY missing: skipping check in development.");
      return true;
    }
    console.error("[chopplan] TURNSTILE_SECRET_KEY missing: sign-ups are refused.");
    return false;
  }
  if (!token) return false;

  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (error) {
    console.error("[chopplan] Turnstile verification failed:", error);
    return false;
  }
}
