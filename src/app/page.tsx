import Link from "next/link";
import { OfferCta } from "@/components/OfferCta";
import { PageViewTracker } from "@/components/PageViewTracker";

const SAMPLE_WEEK = [
  ["MON", "Jollof rice & boiled egg"],
  ["TUE", "Red red with fried plantain"],
  ["WED", "Boiled yam & egg stew"],
  ["THU", "Spaghetti jollof"],
  ["FRI", "Rice & palava sauce"],
  ["SAT", "Indomie stir-fry with veg"],
  ["SUN", "Gari & beans"],
] as const;

const STEPS = [
  "Set your weekly budget",
  "Tell us how you cook and what you don't eat",
  "Get your week of meals and a shopping list",
];

const OFFER_POINTS = [
  "A new plan every week",
  "Shopping list for your market",
  "Swap any meal you don't like",
];

export default function Home() {
  const turnstileSiteKey = process.env.TURNSTILE_SITE_KEY || undefined;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4">
      <PageViewTracker />

      <header className="py-5">
        <Link href="/" prefetch={false} className="font-display text-2xl text-green">
          ChopPlan
        </Link>
      </header>

      <main className="flex-1 space-y-12 pb-12">
        <section className="pt-4">
          <h1 className="font-display text-[2.375rem] leading-[1.08] sm:text-5xl">
            How much can you eat for <span className="text-tomato">GH¢150</span> a week?
          </h1>
          <p className="mt-5 text-lg text-grey">
            ChopPlan plans a week of Ghanaian meals and a shopping list that fits your budget.
            Built for students cooking on one burner.
          </p>
        </section>

        <section aria-labelledby="example-heading">
          <div className="rounded-3xl border border-line bg-card p-5">
            <h2
              id="example-heading"
              className="inline-block rounded-full bg-ink px-3 py-1 text-sm font-semibold text-cream"
            >
              Example plan
            </h2>
            <ol className="mt-4 divide-y divide-line">
              {SAMPLE_WEEK.map(([day, meal]) => (
                <li key={day} className="flex items-baseline gap-4 py-2.5">
                  <span className="w-10 shrink-0 font-mono text-sm font-medium text-green">
                    {day}
                  </span>
                  <span className="font-semibold">{meal}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 border-t-2 border-dashed border-line pt-4">
              Plus a shopping list for your market, with an estimated total.
            </p>
          </div>
          <p className="mt-2 px-1 text-sm text-grey">Example only. Prices vary by market and week.</p>
        </section>

        <section aria-labelledby="how-heading">
          <h2 id="how-heading" className="font-display text-2xl">
            How it works
          </h2>
          <ol className="mt-5 space-y-4">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="font-display flex size-9 shrink-0 items-center justify-center rounded-full border-2 border-green text-green"
                >
                  {i + 1}
                </span>
                <span className="pt-1 text-lg">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section
          id="offer"
          aria-labelledby="offer-heading"
          className="rounded-3xl border-2 border-ink bg-card p-5 sm:p-7"
        >
          <h2 id="offer-heading" className="font-display text-tomato">
            <span className="text-5xl">GH¢5</span>
            <span className="text-2xl"> / week</span>
          </h2>
          <ul className="mt-5 space-y-3">
            {OFFER_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-[0.45em] block h-2.5 w-4 shrink-0 -rotate-45 border-b-[3px] border-l-[3px] border-green"
                />
                <span className="font-semibold">{point}</span>
              </li>
            ))}
          </ul>
          <OfferCta turnstileSiteKey={turnstileSiteKey} />
        </section>
      </main>

      <footer className="border-t border-line py-6 text-sm text-grey">
        <p>A student project from the University of Ghana.</p>
        <p className="mt-2">
          <Link href="/privacy" prefetch={false} className="inline-block py-2 underline underline-offset-4">
            Privacy
          </Link>
        </p>
      </footer>
    </div>
  );
}
