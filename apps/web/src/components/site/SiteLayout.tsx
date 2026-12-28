import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/use-auth";
import { PUBLIC_PAGES } from "@/lib/site";

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`font-serif text-2xl font-medium tracking-tight text-foreground ${className}`}>
      Writhub
    </Link>
  );
}

function AccountLinks({ onNavigate, stacked }: { onNavigate?: () => void; stacked?: boolean }) {
  const { session } = useAuth();
  const wrap = stacked ? "flex flex-col gap-3" : "flex items-center gap-2";
  if (session) {
    return (
      <div className={wrap}>
        <Button asChild {...(onNavigate ? { onClick: onNavigate } : {})}>
          <Link to="/desk">My workspace</Link>
        </Button>
      </div>
    );
  }
  return (
    <div className={wrap}>
      <Button asChild variant="ghost" {...(onNavigate ? { onClick: onNavigate } : {})}>
        <Link to="/auth">Sign In</Link>
      </Button>
      <Button asChild {...(onNavigate ? { onClick: onNavigate } : {})}>
        <Link to="/auth" search={{ mode: "signup" }}>Get Started</Link>
      </Button>
    </div>
  );
}

function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Wordmark />
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {PUBLIC_PAGES.map((page) => (
            <Link
              key={page.to}
              to={page.to}
              activeOptions={{ exact: true }}
              className="border-b border-transparent py-1 text-sm text-muted-foreground transition-colors hover:text-foreground data-[status=active]:border-primary data-[status=active]:text-foreground"
            >
              {page.label}
            </Link>
          ))}
        </nav>
        <div className="hidden lg:block">
          <AccountLinks />
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[min(20rem,85vw)]">
            <SheetHeader className="text-left">
              <SheetTitle className="font-serif text-2xl font-medium">Writhub</SheetTitle>
              <SheetDescription className="sr-only">Site navigation</SheetDescription>
            </SheetHeader>
            <nav aria-label="Main" className="mt-6 flex flex-col">
              {PUBLIC_PAGES.map((page) => (
                <Link
                  key={page.to}
                  to={page.to}
                  onClick={() => setOpen(false)}
                  activeOptions={{ exact: true }}
                  className="border-b border-border py-3.5 font-serif text-xl text-foreground data-[status=active]:text-primary"
                >
                  {page.label}
                </Link>
              ))}
            </nav>
            <div className="mt-8">
              <AccountLinks stacked onNavigate={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-serif text-2xl font-medium">Writhub</p>
          <p className="mt-3 max-w-xs font-serif text-lg italic leading-snug text-muted-foreground">
            Authors create. Publishers discover. Writhub connects.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2.5 text-sm">
          {PUBLIC_PAGES.map((page) => (
            <Link key={page.to} to={page.to} className="text-muted-foreground hover:text-foreground">
              {page.label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Account" className="flex flex-col gap-2.5 text-sm">
          <Link to="/auth" className="text-muted-foreground hover:text-foreground">
            Sign In
          </Link>
          <Link to="/auth" search={{ mode: "signup", as: "author" }} className="text-muted-foreground hover:text-foreground">
            Create an author account
          </Link>
          <Link to="/auth" search={{ mode: "signup", as: "publisher" }} className="text-muted-foreground hover:text-foreground">
            Apply for publisher access
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
