import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import Motion from "@/components/Motion";
import Pricing from "@/components/Pricing";
import { ArrowIcon, LogoMark } from "@/components/ui";
import { CATEGORIES, getPlans, type Category } from "@/lib/content";
import { site } from "@/lib/site";

// Pagina dedicata ai soli pacchetti, da linkare nelle storie e nella bio.
// Si può aprire direttamente su una scheda: /pacchetti?tipo=coppia (o singolo, coaching).

export const metadata: Metadata = {
  title: `Pacchetti e prezzi — ${site.name}, ${site.role} a ${site.city}`,
  description:
    "Percorsi one-to-one, di coppia e coaching a distanza con Rosario Vicario. Prezzi chiari, pacchetti da 3 mesi pagabili in 2 rate: scegli e scrivimi su WhatsApp.",
  alternates: { canonical: "/pacchetti" },
  openGraph: {
    title: `Pacchetti e prezzi — ${site.name}`,
    description: "Scegli il tuo percorso e scrivimi su WhatsApp.",
    locale: "it_IT",
    type: "website",
    images: ["/images/rosario/spalle.jpg"],
  },
};

export default async function PacchettiPage({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  await connection();
  const [plans, { tipo }] = await Promise.all([getPlans(), searchParams]);
  const initialTab = CATEGORIES.includes(tipo as Category) ? (tipo as Category) : undefined;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
        <nav className="gutter mx-auto flex h-16 max-w-[1200px] items-center justify-between md:h-[72px]" aria-label="Principale">
          <Link href="/" className="flex items-center gap-3">
            <LogoMark className="h-6 w-auto" />
            <span className="font-display text-xl uppercase tracking-wide">{site.name}</span>
          </Link>
          <Link href="/" className="group flex h-11 items-center gap-2 text-label-md text-muted transition-colors duration-150 hover:text-ink">
            Il sito
            <ArrowIcon className="size-4 transition-transform duration-150 group-hover:translate-x-1" />
          </Link>
        </nav>
      </header>

      <main className="min-h-svh bg-surface">
        {plans.length > 0 ? (
          <Pricing plans={plans} standalone initialTab={initialTab} />
        ) : (
          <p className="gutter pt-40 pb-24 text-center text-muted">I pacchetti saranno disponibili a breve.</p>
        )}
      </main>

      <footer className="gutter border-t border-line bg-bg py-10">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name} · {site.role} · {site.area}
          </p>
          <Link href="/privacy" className="hover:text-ink">
            Privacy e cookie
          </Link>
        </div>
      </footer>

      <Motion />
    </>
  );
}
