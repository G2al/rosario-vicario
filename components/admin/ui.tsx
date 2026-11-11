import type { ReactNode } from "react";

export const inputClass =
  "w-full border border-line bg-bg px-3 py-2.5 text-[15px] text-ink outline-none transition-colors duration-150 placeholder:text-muted/60 focus:border-silver";

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-label-md text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex h-11 cursor-pointer items-center gap-3 text-[15px]">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-5 accent-[#e3161b]" />
      {label}
    </label>
  );
}

export function PageTitle({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="mb-10">
      <h1 className="text-headline-lg">{title}</h1>
      <p className="mt-3 max-w-[64ch] text-muted">{intro}</p>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`border border-line bg-surface p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function Status({ active }: { active: boolean }) {
  return (
    <span className={`px-2 py-1 text-label-md ${active ? "bg-[#14532d] text-[#86efac]" : "bg-surface-alt text-muted"}`}>
      {active ? "Visibile" : "Nascosto"}
    </span>
  );
}

/** Blocco a fisarmonica per "Nuovo …" e per le schede da modificare. */
export function Fold({ summary, children }: { summary: ReactNode; children: ReactNode }) {
  return (
    <details className="group border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 sm:p-6">
        <div className="min-w-0 flex-1">{summary}</div>
        <span aria-hidden="true" className="faq-icon relative size-4 shrink-0 transition-transform duration-300">
          <span className="absolute top-1/2 left-0 h-0.5 w-full -translate-y-1/2 bg-silver" />
          <span className="absolute top-0 left-1/2 h-full w-0.5 -translate-x-1/2 bg-silver" />
        </span>
      </summary>
      <div className="border-t border-line p-5 sm:p-6">{children}</div>
    </details>
  );
}

/* eslint-disable @next/next/no-img-element */
export function Thumb({ src, label }: { src: string | null; label?: string }) {
  return (
    <figure className="w-full">
      {src ? (
        <img src={src} alt={label ?? ""} className="aspect-[3/4] w-full bg-bg object-cover" />
      ) : (
        <div className="flex aspect-[3/4] w-full items-center justify-center bg-bg text-xs text-muted">Nessuna foto</div>
      )}
      {label && <figcaption className="mt-1.5 text-label-md text-muted">{label}</figcaption>}
    </figure>
  );
}
