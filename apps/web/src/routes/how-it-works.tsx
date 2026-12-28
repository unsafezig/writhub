import { createFileRoute, Link } from "@tanstack/react-router";

import { ClosingBand, container, cta, Eyebrow, PageHero, Steps } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: pageMeta({
      title: "How It Works — Writhub",
      description:
        "Step by step: how authors present manuscripts on Writhub, and how verified publishers discover books and request access from the author.",
    }),
  }),
  component: HowItWorks,
});

const authorSteps = [
  { title: "Register", body: "Create your Writhub account with an email address and a password." },
  { title: "Create an author profile", body: "Write about yourself and choose which details verified publishers may see." },
  { title: "Add a book", body: "Describe the book and add sample chapters or the full manuscript." },
  { title: "Choose visibility settings", body: "Keep the book private, or make its listing discoverable to verified publishers." },
  { title: "Receive publisher access requests", body: "Interested publishers tell you what they would like to read and why." },
  { title: "Approve or reject requests", body: "Pick the material and the length of access, or decline. You can withdraw access later." },
  { title: "Communicate with interested publishers", body: "Continue the conversation inside Writhub." },
];

const publisherSteps = [
  { title: "Register", body: "Create your Writhub account with an email address and a password." },
  { title: "Apply for publisher verification", body: "Send your organization's details for review." },
  { title: "Wait for administrator approval", body: "A Writhub administrator checks every application before listings open." },
  { title: "Discover available books", body: "Browse and filter the listings authors have made discoverable." },
  { title: "Request manuscript access", body: "Ask the author for sample chapters or the full manuscript." },
  { title: "Read approved manuscripts", body: "Read the material the author has opened to you, inside Writhub." },
  { title: "Contact authors through Writhub", body: "Write to the author once access has been granted." },
];

function HowItWorks() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="How it works"
        title="Two paths that meet when the author says yes."
        lead="Authors decide what is seen and who may read. Publishers are verified before they see anything. Here is each path, step by step."
      />

      <section className={`${container} grid gap-16 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20`}>
        <div>
          <Eyebrow>For authors</Eyebrow>
          <h2 className="mb-8 mt-4 font-serif text-3xl font-medium leading-tight sm:text-4xl">From manuscript to conversation.</h2>
          <Steps steps={authorSteps} columns={1} />
          <Button asChild className={`mt-8 ${cta}`}>
            <Link to="/auth" search={{ mode: "signup", as: "author" }}>
              Create Your Author Account
            </Link>
          </Button>
        </div>
        <div>
          <Eyebrow>For publishers</Eyebrow>
          <h2 className="mb-8 mt-4 font-serif text-3xl font-medium leading-tight sm:text-4xl">From verification to reading.</h2>
          <Steps steps={publisherSteps} columns={1} />
          <Button asChild variant="outline" className={`mt-8 ${cta}`}>
            <Link to="/auth" search={{ mode: "signup", as: "publisher" }}>
              Apply for Publisher Access
            </Link>
          </Button>
        </div>
      </section>

      <ClosingBand title="Authors create. Publishers discover. Writhub connects.">
        <Button asChild variant="secondary" className={cta}>
          <Link to="/auth" search={{ mode: "signup" }}>
            Join Writhub
          </Link>
        </Button>
      </ClosingBand>
    </SiteLayout>
  );
}
