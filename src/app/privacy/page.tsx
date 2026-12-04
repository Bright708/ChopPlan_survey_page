import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy | ChopPlan",
  description: "What ChopPlan counts, what it stores, and how to get your details deleted.",
};

export default function PrivacyPage() {
  const emailIsReal = CONTACT_EMAIL.includes("@");

  return (
    <div className="mx-auto w-full max-w-xl px-4">
      <header className="py-5">
        <Link href="/" prefetch={false} className="font-display text-2xl text-green">
          ChopPlan
        </Link>
      </header>

      <main className="space-y-6 pb-12">
        <h1 className="font-display text-3xl leading-tight">Privacy</h1>
        <p className="text-lg">
          ChopPlan is a student project. We haven&apos;t launched yet. This page helps us see if
          people want it. Here is exactly what we keep.
        </p>

        <section className="space-y-2">
          <h2 className="text-xl font-bold">What we count</h2>
          <p>
            We count anonymous page visits and taps on the &ldquo;Get my plan&rdquo; button. Each
            visit gets a random id that is forgotten when you close the tab. We also note where you
            came from (for example, a WhatsApp status or TikTok link).
          </p>
          <p>
            We don&apos;t store names, IP addresses or details about your phone. We don&apos;t use
            cookies or advertising trackers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold">What we store if you sign up</h2>
          <p>
            Only if you choose to leave them: your WhatsApp number or email, and your weekly budget
            if you pick one. We use them only to tell you when ChopPlan launches. We don&apos;t
            sell or share them.
          </p>
          <p>
            The sign-up form uses Cloudflare Turnstile to stop spam robots. Cloudflare checks your
            browser when the form opens.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold">Removing your details</h2>
          <p>
            To have your contact deleted, email{" "}
            {emailIsReal ? (
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-green underline underline-offset-4">
                {CONTACT_EMAIL}
              </a>
            ) : (
              <strong>{CONTACT_EMAIL}</strong>
            )}
            . We&apos;ll remove it.
          </p>
        </section>

        <p>
          <Link href="/" prefetch={false} className="font-semibold text-green underline underline-offset-4">
            Back to ChopPlan
          </Link>
        </p>
      </main>
    </div>
  );
}
