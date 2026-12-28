import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { container, PageHero } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { applyPublisher } from "@/lib/writhub-api.gen";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/publisher-application")({
  head: () => ({
    meta: pageMeta({
      title: "Apply as a publisher — Writhub",
      description: "Apply for a verified publisher account on Writhub.",
      noindex: true,
    }),
  }),
  component: PublisherApplication,
});

const FIELDS = [
  { name: "legalName", label: "Legal name", type: "text", autoComplete: "organization" },
  { name: "registrationNumber", label: "Registration number", type: "text", autoComplete: "off" },
  { name: "country", label: "Country", type: "text", autoComplete: "country-name" },
  { name: "website", label: "Website", type: "url", autoComplete: "url" },
  { name: "businessEmail", label: "Business email", type: "email", autoComplete: "email" },
  { name: "address", label: "Address", type: "text", autoComplete: "street-address" },
  { name: "contactPerson", label: "Contact person", type: "text", autoComplete: "name" },
] as const;

type FieldName = (typeof FIELDS)[number]["name"] | "activities";

function PublisherApplication() {
  const { session, ready } = useAuth();
  const [values, setValues] = useState<Record<FieldName, string>>({
    legalName: "",
    registrationNumber: "",
    country: "",
    website: "",
    businessEmail: "",
    address: "",
    contactPerson: "",
    activities: "",
  });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setProblem("");
    try {
      await applyPublisher({ ...values });
      setDone(true);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "The application could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteLayout>
      <PageHero
        eyebrow="For publishers"
        title="Apply for a verified publisher account"
        lead="Writhub verifies every publisher before authors can share manuscripts with them. Tell us about your organization below."
      />
      <section className={`${container} py-16 sm:py-20`}>
        {ready && !session ? (
          <div className="max-w-xl space-y-6">
            <p className="font-serif text-2xl leading-snug">Sign in first, then complete your publisher application.</p>
            <Button asChild>
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        ) : done ? (
          <div className="max-w-xl space-y-6">
            <p className="font-serif text-2xl leading-snug">
              Application received. A Writhub administrator will review it and get back to you.
            </p>
            <Button asChild variant="ghost">
              <Link to="/desk">Go to your desk</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="grid max-w-xl gap-5">
            {FIELDS.map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name}>{field.label}</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  required
                  value={values[field.name]}
                  onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                />
              </div>
            ))}
            <div className="space-y-2">
              <Label htmlFor="activities">What does your organization publish?</Label>
              <Textarea
                id="activities"
                name="activities"
                required
                rows={5}
                maxLength={3000}
                value={values.activities}
                onChange={(e) => setValues((v) => ({ ...v, activities: e.target.value }))}
              />
            </div>
            {problem ? <p className="text-sm text-destructive">{problem}</p> : null}
            <Button type="submit" disabled={busy}>
              {busy ? "Sending…" : "Send application"}
            </Button>
          </form>
        )}
      </section>
    </SiteLayout>
  );
}
