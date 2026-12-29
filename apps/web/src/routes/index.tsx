import { createFileRoute, Link } from "@tanstack/react-router";

import { ClosingBand, container, cta, Eyebrow, PageHero, Steps } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";

// No head() here: the home route inherits its meta from __root.tsx and ships no
// og:image, so serve-time hosting can inject the project's social preview.
export const Route = createFileRoute("/")({
  component: Index,
});

const steps = [
  {
    title: "Authors present their work",
    body: "Describe each book — genre, language, synopsis, where the manuscript stands. Everything starts private and stays private until the author opens it.",
  },
  {
    title: "Publishers are verified",
    body: "Publishers apply with their organization's details and are verified by a Writhub administrator before they can see or request anything.",
  },
  {
    title: "Authors stay in control",
    body: "Approve exactly which material a publisher may read, and for how long. Access can be withdrawn at any time, and every read is recorded.",
  },
];

function Index() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Writhub"
        title="A trusted meeting place for authors and verified publishers."
        lead="Manuscripts stay private until the author decides. Present your work to professional publishers, receive their requests, and choose exactly what gets read — and by whom."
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
        <Eyebrow>How it works</Eyebrow>
        <h2 className="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">
          From first draft to the right publisher, on your terms.
        </h2>
        <div className="mt-12">
          <Steps steps={steps} />
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className={`${container} grid gap-12 py-16 sm:py-24 md:grid-cols-2 md:gap-16`}>
          <div>
            <Eyebrow>For authors</Eyebrow>
            <h2 className="mt-4 font-serif text-3xl font-medium leading-tight sm:text-4xl">
              Your work stays yours.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Sharing a manuscript for evaluation transfers no rights. You decide
              who reads what, for how long — and you can change your mind at any
              time.
            </p>
            <div className="mt-8">
              <Button asChild variant="outline" className={cta}>
                <Link to="/for-authors">For authors</Link>
              </Button>
            </div>
          </div>
          <div>
            <Eyebrow>For publishers</Eyebrow>
            <h2 className="mt-4 font-serif text-3xl font-medium leading-tight sm:text-4xl">
              Discover manuscripts worth reading.
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
              Browse discoverable listings from authors who are looking for a
              publisher, request the material you want to evaluate, and read
              approved manuscripts inside Writhub.
            </p>
            <div className="mt-8">
              <Button asChild variant="outline" className={cta}>
                <Link to="/for-publishers">For publishers</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <ClosingBand
        title="Good writing finds its publisher here."
        lead="Create your account and add your first book. It stays private until you say otherwise."
      >
        <Button asChild variant="secondary" className={cta}>
          <Link to="/auth" search={{ mode: "signup", as: "author" }}>
            Create Your Author Account
          </Link>
        </Button>
      </ClosingBand>
    </SiteLayout>
  );
}
