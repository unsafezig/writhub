import type { ReactNode } from "react";

export const container = "mx-auto max-w-6xl px-5 sm:px-8";
/** Large call-to-action sizing for the Button component. */
export const cta = "h-12 px-7 text-base";

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-xs font-semibold uppercase tracking-[0.18em] text-primary ${className}`}>{children}</p>;
}

/** The opening of an inner page: eyebrow, serif headline, lead paragraph and its actions. */
export function PageHero({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead: string; children?: ReactNode }) {
  return (
    <section className="border-b border-border">
      <div className={`${container} py-16 sm:py-24`}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-5 max-w-4xl text-balance font-serif text-4xl font-medium leading-[1.08] tracking-tight sm:text-6xl">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">{lead}</p>
        {children ? <div className="mt-9 flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </section>
  );
}

/** A ruled list of short statements, set like the contents page of a journal. */
export function RuledList({ items, columns = 2 }: { items: { title: string; body: string }[]; columns?: 1 | 2 }) {
  return (
    <dl className={columns === 2 ? "grid gap-x-12 md:grid-cols-2" : "grid"}>
      {items.map((item) => (
        <div key={item.title} className="border-t border-border py-6">
          <dt className="font-serif text-2xl font-medium leading-snug">{item.title}</dt>
          <dd className="mt-2 max-w-prose leading-relaxed text-muted-foreground">{item.body}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Numbered steps with large serif numerals. */
export function Steps({ steps, columns = 3 }: { steps: { title: string; body: string }[]; columns?: 1 | 3 }) {
  return (
    <ol className={columns === 3 ? "grid gap-10 md:grid-cols-3" : "grid"}>
      {steps.map((step, index) => (
        <li
          key={step.title}
          className={columns === 3 ? "border-t border-foreground pt-5" : "grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-4 border-t border-border py-6"}
        >
          <span aria-hidden="true" className="font-serif text-4xl font-medium text-primary">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className={columns === 3 ? "mt-4" : ""}>
            <h3 className="font-serif text-2xl font-medium leading-snug">{step.title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** The dark closing band that ends each public page. */
export function ClosingBand({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <section className="bg-ink text-ink-foreground">
      <div className={`${container} py-20 text-center sm:py-28`}>
        <h2 className="mx-auto max-w-3xl text-balance font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl">{title}</h2>
        {lead ? <p className="mx-auto mt-5 max-w-xl text-lg text-ink-muted">{lead}</p> : null}
        <div className="mt-9 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </section>
  );
}
