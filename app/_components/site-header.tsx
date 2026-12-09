import Link from "next/link";

import { AuthNav } from "@/features/auth";
import { ThemeToggle } from "@/features/theme";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-208 items-center justify-between px-4 pt-6 pb-2">
      <Link href="/" className="flex items-center gap-2 text-base font-semibold tracking-tight">
        <span className="grid size-6.5 place-items-center rounded-md bg-primary font-mono text-xs text-primary-foreground">
          md
        </span>
        feedme
      </Link>
      <nav className="flex items-center gap-1">
        <AuthNav />
        <ThemeToggle />
      </nav>
    </header>
  );
}
