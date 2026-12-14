"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/updates", label: "Updates" },
  { href: "/cosmetics", label: "Cosmetics" },
  { href: "/shop", label: "Item Shop" },
];

function Links({ active }: { active: string | null }) {
  return (
    <nav className="flex gap-1 overflow-x-auto text-sm">
      {LINKS.map((l) => {
        const on = active !== null && (l.href === "/" ? active === "/" : active.startsWith(l.href));
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`whitespace-nowrap rounded-md px-3 py-1.5 font-medium transition ${
              on ? "bg-white/10 text-white" : "text-white/60 hover:text-white"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavLinks() {
  return <Links active={usePathname()} />;
}

export function StaticNavLinks() {
  return <Links active={null} />;
}
