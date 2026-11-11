import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export const metadata: Metadata = { title: "Pannello — Rosario Vicario", robots: { index: false, follow: false } };

const tabs = [
  { href: "/admin/risultati", label: "Prima / dopo" },
  { href: "/admin/recensioni", label: "Recensioni" },
  { href: "/admin/pacchetti", label: "Pacchetti" },
  { href: "/admin/attestati", label: "Attestati" },
  { href: "/admin/impostazioni", label: "Impostazioni" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur-md">
        <div className="gutter mx-auto flex h-16 max-w-[1100px] items-center justify-between gap-4">
          <Link href="/admin" className="flex items-center gap-3">
            <LogoMark className="h-6 w-auto" />
            <span className="font-display text-lg uppercase">Pannello</span>
          </Link>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" className="h-10 px-3 text-label-md leading-10 text-muted hover:text-ink">
              Vedi il sito
            </a>
            <form action={logout}>
              <button type="submit" className="h-10 border border-line-strong px-3 text-label-md text-muted hover:text-ink">
                Esci
              </button>
            </form>
          </div>
        </div>
        <nav className="gutter mx-auto max-w-[1100px] overflow-x-auto" aria-label="Sezioni del pannello">
          <ul className="flex gap-1 pb-2">
            {tabs.map((t) => (
              <li key={t.href}>
                <Link
                  href={t.href}
                  className="block whitespace-nowrap px-3 py-2 text-label-md text-muted hover:bg-surface hover:text-ink"
                >
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="gutter mx-auto max-w-[1100px] py-10 md:py-14">{children}</main>
    </div>
  );
}
