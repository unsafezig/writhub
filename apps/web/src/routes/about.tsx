import { createFileRoute, Link } from "@tanstack/react-router";

import { ClosingBand, container, cta, Eyebrow, PageHero, RuledList } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: pageMeta({
      title: "About — Writhub",
      description:
        "Writhub exists to make it easier for good writing to find the right publisher, while authors keep control of their work.",
    }),
  }),
  component: About,
});

const principles = [
  { title: "The author decides", body: "When, how and with whom a manuscript is shared is the author's choice, every time." },
  { title: "Private first", body: "Books and manuscripts are private by default. Nothing is open unless the author opens it." },
  { title: "Publishers are verified", body: "Publisher access is granted by a Writhub administrator after review, not by registration." },
  { title: "Not a social network", body: "There are no feeds, followers or public chapters. Writhub is a professional environment." },
];

function About() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="About Writhub"
        title="Writhub exists to make it easier for good writing to find the right publisher."
        lead="It is a platform built around one relationship: the one between a writer and a publisher."
      />

      <section className={`${container} grid gap-10 py-16 sm:py-24 md:grid-cols-[1fr_1.3fr] md:gap-16`}>
        <h2 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">What we believe</h2>
        <div className="space-y-6 font-serif text-2xl leading-snug">
          <p>
            We believe that authors should retain control over their work and decide when, how and with whom their manuscripts are shared.
          </p>
          <p className="text-muted-foreground">
            And we believe publishers do their best work when they can read with the author's trust, in a place made for that purpose.
          </p>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className={`${container} py-16 sm:py-24`}>
          <Eyebrow>Principles</Eyebrow>
          <div className="mt-8">
            <RuledList items={principles} />
          </div>
        </div>
      </section>

      <ClosingBand title="Authors create. Publishers discover. Writhub connects.">
        <Button asChild variant="secondary" className={cta}>
          <Link to="/auth" search={{ mode: "signup" }}>
            Join Writhub
          </Link>
        </Button>
        <Button asChild variant="ghost" className={`${cta} text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground`}>
          <Link to="/how-it-works">Discover how it works</Link>
        </Button>
      </ClosingBand>
    </SiteLayout>
  );
}
