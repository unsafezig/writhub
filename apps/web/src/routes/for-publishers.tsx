import { createFileRoute, Link } from "@tanstack/react-router";

import { ClosingBand, container, cta, Eyebrow, PageHero, RuledList } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/for-publishers")({
  head: () => ({
    meta: pageMeta({
      title: "For Publishers — Writhub",
      description:
        "Discover emerging authors and request access to promising manuscripts. Publisher access on Writhub requires identity and organization verification.",
    }),
  }),
  component: ForPublishers,
});

const features = [
  { title: "Professional publisher profiles", body: "Your organization appears to authors under its verified name, so they know who is asking to read their work." },
  { title: "Verified publisher identity", body: "Every publisher is checked by a Writhub administrator before any listing opens to them." },
  { title: "Manuscript discovery", body: "Browse the books authors have chosen to make discoverable, and save the ones you want to return to." },
  { title: "Genre and language filtering", body: "Narrow the listings by title, genre and language to find work that fits your list." },
  { title: "Author-approved access", body: "Ask an author for sample chapters or the full manuscript, and tell them why. The author decides." },
  { title: "Secure manuscript reading", body: "Read approved material inside Writhub. Each reading is recorded for the author, and access can end or be withdrawn." },
  { title: "Direct communication with authors", body: "Once access is granted, write to the author through Writhub. No email addresses are exchanged." },
];

function ForPublishers() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="For publishers"
        title="Find the manuscripts that are not yet on anyone's desk."
        lead="Writhub is where authors present work in progress and finished manuscripts to verified publishing professionals, and to no one else."
      >
        <Button asChild className={cta}>
          <Link to="/auth" search={{ mode: "signup", as: "publisher" }}>
            Apply for Publisher Access
          </Link>
        </Button>
        <Button asChild variant="outline" className={cta}>
          <Link to="/how-it-works">See how it works</Link>
        </Button>
      </PageHero>

      <section className={`${container} py-16 sm:py-24`}>
        <Eyebrow>What Writhub offers</Eyebrow>
        <h2 className="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">A considered way to meet new authors.</h2>
        <div className="mt-10">
          <RuledList items={features} />
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className={`${container} grid gap-8 py-16 sm:py-24 md:grid-cols-[1fr_1.2fr] md:gap-16`}>
          <div>
            <Eyebrow>Verification</Eyebrow>
            <h2 className="mt-4 font-serif text-3xl font-medium leading-tight sm:text-4xl">Registration alone does not make an account a publisher.</h2>
          </div>
          <div className="space-y-5 text-lg leading-relaxed text-muted-foreground">
            <p>
              After you register, you apply with your organization's legal name, registration number, country, official website, business
              email, address, contact person and a description of your publishing activities.
            </p>
            <p>
              A Writhub administrator reviews every application. Listings and access requests open only once your organization has been
              verified, and verification can be suspended or revoked.
            </p>
            <p>These details are seen only by Writhub administrators.</p>
          </div>
        </div>
      </section>

      <ClosingBand title="Authors trust Writhub because publishers are verified." lead="Register, then send your organization's details for review.">
        <Button asChild variant="secondary" className={cta}>
          <Link to="/auth" search={{ mode: "signup", as: "publisher" }}>
            Apply for Publisher Access
          </Link>
        </Button>
      </ClosingBand>
    </SiteLayout>
  );
}
