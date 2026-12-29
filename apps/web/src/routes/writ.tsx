import { createFileRoute, Link } from "@tanstack/react-router";

import { ClosingBand, container, cta, Eyebrow, PageHero, RuledList, Steps } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/writ")({
  head: () => ({
    meta: pageMeta({
      title: "Writ — version control for writers | Writhub",
      description:
        "Writ keeps every version of your work: automatic checkpoints, readable history, and a portable .writpkg format you can verify anywhere — no account, server or particular app required.",
    }),
  }),
  component: Writ,
});

const principles = [
  {
    title: "Simple",
    body: "Version history should feel natural to writers, not to software developers. No branches-and-merges maze, no commands to memorise before your first chapter is safe.",
  },
  {
    title: "Safe",
    body: "Previous versions remain recoverable. A checkpoint is a saved state of the complete project, and restoring never silently destroys the current text — the present is preserved before the past returns.",
  },
  {
    title: "Automatic",
    body: "Writ protects work without constant manual actions: checkpoints happen as you write, and unchanged content is recognised instead of duplicated.",
  },
  {
    title: "Transparent",
    body: "Writers should understand what changed and when. History is chapter- and document-level, compares versions in readable text, and carries the integrity hashes to prove a file is intact.",
  },
  {
    title: "Portable",
    body: "Your writing and its history are not locked into one application or platform. A Writ Package is plain ZIP or JSON plus Markdown chapters — readable in decades, with or without Writ itself.",
  },
  {
    title: "Independent",
    body: "Writ works as its own tool, offline, with no account and no server. WriterDeck and Writhub are channels that speak the format — neither owns it, and neither is required to use it.",
  },
];

const flow = [
  {
    title: "Checkpoint",
    body: "A checkpoint freezes the complete project at one saved moment — manually when you decide, automatically as you write. Project, chapter and checkpoint identifiers never change once assigned.",
  },
  {
    title: "Package",
    body: "Export any checkpoint as a .writpkg: a manifest plus the exact chapter bytes, each with its SHA-256, combined into one content hash that identifies the ordered set. Full manuscript or a chosen subset — your explicit action, never automatic sending.",
  },
  {
    title: "Verify anywhere",
    body: "Any conforming tool can create, read and verify a package without a network, an account or another application. Receiving the same package twice is safe: idempotent by design, conflicts detected instead of silently absorbed.",
  },
];

const formatFacts = [
  {
    title: "Byte-exact, always",
    body: "Chapter bytes are preserved exactly — no Unicode normalisation, no line-ending conversion, no trimmed whitespace. Ä written one way is not silently rewritten the other way.",
  },
  {
    title: "Plain-text core",
    body: "Chapters are UTF-8 Markdown any editor can open. The format is ZIP, JSON and SHA-256 only — technologies documented well enough to outlive every current tool.",
  },
  {
    title: "Strict validation, honest errors",
    body: "Receivers validate everything before accepting anything, and report precise error codes — hash mismatch, size mismatch, policy limits — so a damaged file says what is actually wrong.",
  },
  {
    title: "Small by design",
    body: "A package contains a manuscript, not a whole project: at most 64 MiB of chapters. Notes, research and history archives belong to their own formats, not this one.",
  },
];

const status = [
  {
    title: "Format v1, stable",
    body: "The Writ Package format reached v1 stability on 28 December 2026 after owner approval of every open design decision. Archived v1 packages remain readable by future versions.",
  },
  {
    title: "Reference implementation",
    body: "An independent Rust implementation (writ-core) produces and validates packages — directory, ZIP and JSON transports — with a command-line interface for create, verify, info and convert. It is tested against the format's reference test vectors TV1–TV10.",
  },
  {
    title: "Already speaking WriterDeck",
    body: "WriterDeck's producer and receiver cores are cross-verified against the reference implementation: packages written on one side verify cleanly on the other, byte for byte.",
  },
];

function Writ() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Writ"
        title="Version control for writers. Keep every version of your work."
        lead="Manuscripts change, chapters are rewritten, ideas are removed — and old versions sometimes need to come back. Writ keeps a reliable, understandable history of your writing, without asking you to learn Git."
      >
        <Button asChild className={cta}>
          <Link to="/writerdeck">See WriterDeck, the writing environment</Link>
        </Button>
        <Button asChild variant="outline" className={cta}>
          <Link to="/for-authors">For authors</Link>
        </Button>
      </PageHero>

      <section className={`${container} py-16 sm:py-24`}>
        <Eyebrow>Core principles</Eyebrow>
        <h2 className="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">
          Your work, protected without getting in your way.
        </h2>
        <div className="mt-10">
          <RuledList items={principles} />
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className={`${container} py-16 sm:py-24`}>
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">
            Checkpoint. Package. Verify anywhere.
          </h2>
          <div className="mt-12">
            <Steps steps={flow} />
          </div>
          <div className="mt-16">
            <h3 className="font-serif text-2xl font-medium leading-tight sm:text-3xl">
              The format, briefly.
            </h3>
            <div className="mt-8">
              <RuledList items={formatFacts} />
            </div>
          </div>
        </div>
      </section>

      <section className={`${container} py-16 sm:py-24`}>
        <Eyebrow>Honest status</Eyebrow>
        <h2 className="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">
          Stable where it counts, still growing where it should.
        </h2>
        <div className="mt-10">
          <RuledList items={status} columns={1} />
        </div>
        <div className="mt-12 max-w-3xl space-y-5 text-lg leading-relaxed text-muted-foreground">
          <p>
            Writ is intentionally not a Git replacement: no Git protocol, no distributed
            repositories, no complex branching in v1 — and never a mandatory cloud account.
            Sending a package to a service like Writhub is one optional use; the same package
            is equally valid on a USB stick, in an email, or in an archive kept for decades.
          </p>
        </div>
      </section>

      <ClosingBand
        title="Write in WriterDeck. Keep every version in Writ."
        lead="Two independent tools, one open format — so your book and its history outlive every device and application you write them on."
      >
        <Button asChild variant="secondary" className={cta}>
          <Link to="/writerdeck">Meet WriterDeck</Link>
        </Button>
      </ClosingBand>
    </SiteLayout>
  );
}
