import { createFileRoute, Link } from "@tanstack/react-router";

import { container, PageHero } from "@/components/site/parts";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { pageMeta } from "@/lib/site";

export const Route = createFileRoute("/desk")({
  head: () => ({
    meta: pageMeta({
      title: "Your desk — Writhub",
      description: "Your Writhub workspace: books, manuscript material, access requests and messages.",
      noindex: true,
    }),
  }),
  component: Desk,
});

function Desk() {
  const { session, ready } = useAuth();
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Your workspace"
        title="Your desk"
        lead="Books, manuscript material, access requests and messages — managed here on the web and in the Writhub phone app."
      />
      <section className={`${container} py-16 sm:py-20`}>
        {ready && !session ? (
          <div className="max-w-xl space-y-6">
            <p className="font-serif text-2xl leading-snug">
              Sign in to see your books and workspace.
            </p>
            <Button asChild>
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        ) : (
          <div className="max-w-xl space-y-6">
            <p className="font-serif text-2xl leading-snug">
              The full web workspace is on its way. For now, manage your books, manuscript versions
              and publisher requests in the Writhub phone app — everything you do there is waiting
              for you here.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/for-authors">How Writhub works for authors</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link to="/how-it-works">How it works</Link>
              </Button>
            </div>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
