"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";

export function SiteHeader() {
  const n = useAppSelector((s) => s.preferences.shortlistIds.length);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-4 px-5 md:px-10">
        <Link href="/" className="flex items-center gap-3 text-lg font-semibold tracking-tight">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-base font-bold text-primary-foreground"
            aria-hidden
          >
            FY
          </span>
          <span className="text-foreground">
            Find<span className="text-primary">Your</span>Car
          </span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link
            href="/compare"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "inline-flex items-center",
            )}
          >
            Shortlist
            {n > 0 ? (
              <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">
                {n}
              </span>
            ) : null}
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
