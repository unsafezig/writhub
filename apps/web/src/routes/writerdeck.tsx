import { createFileRoute, Link } from "@tanstack/react-router";

import { ClosingBand, container, cta, Eyebrow, PageHero, RuledList, Steps } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/writerdeck")({
  head: () => ({
    meta: pageMeta({
      title: "WriterDeck — write a whole book, offline | Writhub",
      description:
        "WriterDeck is a dedicated writing environment in Väinö OS (Zinux): write a whole book offline from first idea to a manuscript you can export. Plain Markdown on disk, verified saves, nothing is lost.",
    }),
  }),
  component: WriterDeck,
});

const principles = [
  {
    title: "The author owns the text",
    body: "AI never modifies the manuscript without an explicit author action. Proposals are shown separately — accept, reject or copy is always your decision, and no AI tool can write to a manuscript file.",
  },
  {
    title: "Offline first",
    body: "Writing never depends on a network connection, an AI service or an external server. Every core feature works with the network absent.",
  },
  {
    title: "Text on disk",
    body: "Your book is plain Markdown files plus a small project.json — no proprietary container. Any text editor can open it, now and in thirty years.",
  },
  {
    title: "Nothing is lost",
    body: "Autosave writes, flushes and reads back before it dares to say “saved”. A crash, a power cut or a full disk must never silently destroy text — and a failed save stays visibly unsaved instead of truncating your words.",
  },
  {
    title: "Small and calm",
    body: "Keyboard-first, no notifications, no background processes, no animation. Built to stay responsive on modest hardware — starting editable text in under three seconds is the budget, not a wish.",
  },
];

const workflow = [
  {
    title: "Write",
    body: "A full-screen editor with the chapter tree beside your text: fast typing, find and replace, notes and research as plain Markdown, and word counts for the chapter and the whole book. UI strings in English and Finnish, keyboard layout included.",
  },
  {
    title: "Protect",
    body: "History snapshots per chapter, whole-project checkpoints in an append-only journal, daily backups and an explicit USB copy that verifies every file by checksum. Restoring never overwrites — it appends a new record.",
  },
  {
    title: "Export",
    body: "Export the whole book or selected chapters as Markdown or TXT — and, through Writ, as a verifiable .writpkg package you can archive, email or hand to Writhub. The project format is the same contract for the native app and any portable renderer.",
  },
];

const status = [
  {
    title: "Proven",
    body: "The pure book core (project model, ordering, Markdown assembly, storage with verified writes) is host-tested, and the checkpoint + package export path is proven in QEMU: checkpoint, export, and the checkpoint itself unchanged afterwards.",
  },
  {
    title: "In progress",
    body: "WriterDeck runs in Väinö OS on the Zinux kernel. The remaining platform work is storage capacity for a whole book on the HP Stream, the eMMC/SD driver path, the Finnish keyboard layout, and the finished editor application.",
  },
  {
    title: "Later, deliberately",
    body: "A styled Virta-native editor and AI assistance arrive only when the platform can run them. Until then the editor behaves exactly as before — AI absence degrades a panel, never the writing.",
  },
];

function WriterDeck() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="WriterDeck"
        title="Write a whole book, offline — on hardware you own."
        lead="WriterDeck is a dedicated writing environment in Väinö OS, built on the Zinux kernel. Open it and write: from the first idea to a manuscript you can export, with the network unplugged."
      >
        <Button asChild className={cta}>
          <Link to="/writ">How Writ protects the history</Link>
        </Button>
        <Button asChild variant="outline" className={cta}>
          <Link to="/how-it-works">How Writhub works</Link>
        </Button>
      </PageHero>

      <section className={`${container} py-16 sm:py-24`}>
        <Eyebrow>Principles</Eyebrow>
        <h2 className="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">
          Five rules the editor never breaks.
        </h2>
        <div className="mt-10">
          <RuledList items={principles} />
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className={`${container} py-16 sm:py-24`}>
          <Eyebrow>The work itself</Eyebrow>
          <h2 className="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">
            One project folder, nothing proprietary.
          </h2>
          <div className="mt-6 max-w-3xl space-y-5 text-lg leading-relaxed text-muted-foreground">
            <p>
              A book is a folder: <code className="text-foreground">project.json</code> carries the
              identity, chapters in order, goals and settings — the chapter files themselves are
              authors' text only, with no generated frontmatter rewritten behind your back.
              Chapter order lives in <code className="text-foreground">project.json</code>, not in
              file names, so reordering never mass-renames files.
            </p>
            <p>
              Everything is UTF-8 and round-trips byte for byte through save, export and import —
              Finnish ä and ö, combining sequences included. Notes, ideas, characters and research
              live beside the manuscript as Markdown and can be marked incorporated once they
              reach the text.
            </p>
          </div>
          <div className="mt-12">
            <Steps steps={workflow} />
          </div>
        </div>
      </section>

      <section className={`${container} py-16 sm:py-24`}>
        <Eyebrow>Honest status</Eyebrow>
        <h2 className="mt-4 max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">
          Built in the open, measured before claimed.
        </h2>
        <div className="mt-10">
          <RuledList items={status} columns={1} />
        </div>
      </section>

      <ClosingBand
        title="The writing environment and the history it keeps."
        lead="WriterDeck writes the book; Writ keeps every version of it — as files you can verify anywhere, without any particular machine."
      >
        <Button asChild variant="secondary" className={cta}>
          <Link to="/writ">Meet Writ</Link>
        </Button>
      </ClosingBand>
    </SiteLayout>
  );
}
