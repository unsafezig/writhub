import { createFileRoute, Link } from "@tanstack/react-router";

import { ClosingBand, container, cta, Eyebrow, PageHero, RuledList } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/for-authors")({
  head: () => ({
    meta: pageMeta({
      title: "For Authors — Writhub",
      description:
        "Present your manuscripts to verified publishers without publishing them. Your work stays private, and you decide who reads it and for how long.",
    }),
  }),
  component: ForAuthors,
});

const benefits = [
  { title: "Create an author profile", body: "Introduce yourself in your own words, and choose field by field what verified publishers may see. Your email address is never shown." },
  { title: "Present your books and manuscripts", body: "Describe each book with its genre, language, synopsis and where the manuscript stands, from first idea to completed draft." },
  { title: "Keep control over visibility", body: "Every book starts private. Make a listing discoverable when you are ready, and make it private again whenever you choose." },
  { title: "Receive publisher access requests", body: "A verified publisher who is interested tells you what they would like to read and why. The manuscript stays closed until you answer." },
  { title: "Approve or decline", body: "Choose exactly which material a publisher may read and for how long. You can withdraw access at any time." },
  { title: "Talk with publishers", body: "Once you have approved a request, you and the publisher can write to each other inside Writhub." },
  { title: "Keep your intellectual property", body: "Your work remains yours. Sharing a manuscript for evaluation transfers no rights." },
];

function ForAuthors() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="For authors"
        title="Show your work to publishers, without showing it to the world."
        lead="Writhub gives you a professional place to present your manuscripts. Nothing is public, and nothing is read without your approval."
      >
        <Button asChild className={cta}>
          <Link to="/auth" search={{ mode: "signup", as: "author" }}>
            Create Your Author Account
          </Link>
        </Button>
        <Button asChild variant="outline" className={cta}>
          <Link to="/how-it-works">See how it works</Link>
        </Button>
      </PageHero>

      <section className={`${container} py-16 sm:py-24`}>
        <Eyebrow>What you can do</Eyebrow>
        <h2 className="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">Everything stays in your hands.</h2>
        <div className="mt-10">
          <RuledList items={benefits} />
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className={`${container} grid gap-8 py-16 sm:py-24 md:grid-cols-[1fr_1.2fr] md:gap-16`}>
          <h2 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">You do not need to publish unfinished work.</h2>
          <div className="space-y-5 text-lg leading-relaxed text-muted-foreground">
            <p>
              Writhub is not a place to post chapters for an audience. A discoverable listing shows verified publishers the description you
              wrote, never the manuscript itself.
            </p>
            <p>
              The text is opened only to a publisher you have approved, only for the material you chose, and each time they open it the
              visit is written down for you to see.
            </p>
          </div>
        </div>
      </section>

      <ClosingBand title="Your manuscript, on your terms." lead="Create your account and add your first book. It stays private until you say otherwise.">
        <Button asChild variant="secondary" className={cta}>
          <Link to="/auth" search={{ mode: "signup", as: "author" }}>
            Create Your Author Account
          </Link>
        </Button>
      </ClosingBand>
    </SiteLayout>
  );
}
