import Image from "next/image";
import type { Review } from "@/lib/content";
import { Eyebrow, Lines } from "./ui";

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("it-IT", { month: "long", year: "numeric" }).format(new Date(`${iso}T12:00:00`));

function Stars({ value }: { value: number }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`${value} stelle su 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 24 24" className={`size-4 ${i <= value ? "text-red" : "text-line-strong"}`} fill="currentColor" aria-hidden="true">
          <path d="M12 2.5l2.94 6.26 6.81.74-5.08 4.6 1.4 6.72L12 17.4l-6.07 3.42 1.4-6.72-5.08-4.6 6.81-.74z" />
        </svg>
      ))}
    </div>
  );
}

export default function Reviews({ reviews }: { reviews: Review[] }) {
  const average = reviews.reduce((s, r) => s + r.stars, 0) / reviews.length;

  return (
    <section id="recensioni" className="section-y gutter border-t border-line">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Eyebrow>Recensioni</Eyebrow>
            <Lines className="mt-6 text-headline-lg" lines={["Parola", "ai clienti"]} />
          </div>
          <div className="flex items-end gap-4" data-reveal>
            <span className="text-stat">{average.toFixed(1).replace(".", ",")}</span>
            <div className="pb-1">
              <Stars value={Math.round(average)} />
              <p className="mt-2 text-label-wide text-muted">
                {reviews.length} {reviews.length === 1 ? "recensione" : "recensioni"}
              </p>
            </div>
          </div>
        </div>

        <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <li key={r.id} className="corner-cut flex flex-col border border-line bg-surface p-6 sm:p-8" data-reveal>
              <Stars value={r.stars} />
              <blockquote className="mt-6 flex-1 text-[17px] leading-relaxed text-ink">
                <p className="whitespace-pre-line">{r.text}</p>
              </blockquote>
              <footer className="mt-8 flex items-center gap-4 border-t border-line pt-6">
                {r.photo && (
                  <span className="relative size-12 shrink-0 overflow-hidden bg-surface-alt">
                    <Image src={r.photo} alt="" fill sizes="48px" unoptimized={r.photo.startsWith("/uploads/")} className="object-cover" />
                  </span>
                )}
                <div>
                  <p className="text-headline-sm">{r.name}</p>
                  {r.date && <p className="mt-1 text-label-wide text-muted">{formatDate(r.date)}</p>}
                </div>
              </footer>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
