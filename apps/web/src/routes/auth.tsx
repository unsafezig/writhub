import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useId, useState, type FormEvent } from "react";

import { Wordmark } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@writhub/shared-api/integrations/supabase/client";
import { pageMeta } from "@/lib/site";

type Search = { mode?: "signup"; as?: "author" | "publisher" };

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const as = s["as"];
    return {
      ...(s["mode"] === "signup" ? { mode: "signup" as const } : {}),
      ...(as === "author" || as === "publisher" ? { as } : {}),
    };
  },
  head: () => ({
    meta: pageMeta({
      title: "Sign in — Writhub",
      description: "Sign in to Writhub or create your account.",
      noindex: true,
    }),
  }),
  component: AuthPage,
});

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { session, ready } = useAuth();
  const emailId = useId();
  const passwordId = useId();
  const signup = search.mode === "signup";
  const publisher = search.as === "publisher";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState(false);

  // Signed-in people go straight to their workspace; publisher applicants to the application.
  useEffect(() => {
    if (!ready || !session) return;
    void navigate({ to: publisher ? "/publisher-application" : "/desk", replace: true });
  }, [ready, session, publisher, navigate]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const address = email.trim();
    if (!address || password.length < 8) {
      setProblem("Enter your email and a password of at least 8 characters.");
      return;
    }
    setBusy(true);
    setProblem("");
    if (signup) {
      const back = `${window.location.origin}/auth${publisher ? "?as=publisher" : ""}`;
      const { data, error } = await supabase.auth.signUp({ email: address, password, options: { emailRedirectTo: back } });
      if (error) setProblem("We could not create the account. Check the email address, or sign in if you already have one.");
      else if (!data.session) setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: address, password });
      if (error) setProblem("That email and password did not match. If you just signed up, confirm your email first.");
    }
    setBusy(false);
  };

  const heading = signup ? (publisher ? "Apply for publisher access" : search.as === "author" ? "Create your author account" : "Join Writhub") : "Sign in";
  const lead = signup
    ? publisher
      ? "First create your Writhub account. Next you send your organization's details, and a Writhub administrator reviews them before publisher access opens."
      : "Create your account to add your books. Everything stays private until you decide otherwise."
    : "Welcome back.";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center px-5 sm:px-8">
        <Wordmark />
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <h1 className="font-serif text-4xl font-medium leading-tight tracking-tight">{heading}</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">{lead}</p>

          {sent ? (
            <div className="mt-8 space-y-5">
              <p role="status" className="border-l-2 border-primary pl-4 leading-relaxed">
                We sent a confirmation link to {email.trim()}. Open it to finish creating your account.
              </p>
              <Button asChild variant="outline">
                <Link to="/auth" search={publisher ? { as: "publisher" } : {}} onClick={() => setSent(false)}>
                  Back to sign in
                </Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label htmlFor={emailId}>Email</Label>
                <Input id={emailId} type="email" autoComplete="email" className="h-11" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor={passwordId}>Password</Label>
                <Input
                  id={passwordId}
                  type="password"
                  autoComplete={signup ? "new-password" : "current-password"}
                  className="h-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {problem ? (
                <p role="alert" className="text-sm text-destructive">
                  {problem}
                </p>
              ) : null}
              <Button type="submit" disabled={busy} className="h-12 w-full text-base">
                {busy ? "One moment…" : signup ? "Create account" : "Sign in"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                {signup ? "Already have an account? " : "New to Writhub? "}
                <Link
                  to="/auth"
                  search={{ ...(signup ? {} : { mode: "signup" as const }), ...(search.as ? { as: search.as } : {}) }}
                  onClick={() => setProblem("")}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {signup ? "Sign in" : "Create an account"}
                </Link>
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
