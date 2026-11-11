import ActionForm from "@/components/admin/ActionForm";
import { Check, Field, Fold, inputClass, PageTitle, Status } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getReviews, type Review } from "@/lib/content";
import { deleteReview, saveReview } from "../../actions";

const fileInput = `${inputClass} file:mr-3 file:border-0 file:bg-surface-alt file:px-3 file:py-1.5 file:text-ink`;

function ReviewFields({ r }: { r?: Review }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {r && <input type="hidden" name="id" value={r.id} />}
      <Field label="Nome cliente" hint="Es. Marco R.">
        <input name="name" defaultValue={r?.name} required className={inputClass} />
      </Field>
      <Field label="Stelle">
        <select name="stars" defaultValue={r?.stars ?? 5} className={inputClass}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {"★".repeat(n)} ({n})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Testo della recensione" className="sm:col-span-2">
        <textarea name="text" defaultValue={r?.text} required rows={5} className={inputClass} />
      </Field>
      <Field label="Data" hint="Facoltativa: sul sito compaiono mese e anno">
        <input type="date" name="date" defaultValue={r?.date ?? ""} className={inputClass} />
      </Field>
      <Field label={r?.photo ? "Sostituisci foto" : "Foto (facoltativa)"}>
        <input type="file" name="photo" accept="image/*" className={fileInput} />
      </Field>
      <Field label="Ordine" hint="Numero più basso = mostrata prima">
        <input type="number" name="sort" defaultValue={r?.sort ?? 0} className={inputClass} />
      </Field>
      <div>
        <Check name="active" label="Visibile sul sito" defaultChecked={r ? r.active : true} />
        {r?.photo && <Check name="remove_photo" label="Rimuovi la foto" />}
      </div>
    </div>
  );
}

/* eslint-disable @next/next/no-img-element */
export default async function ReviewsAdmin() {
  await requireAdmin();
  const reviews = await getReviews(true);

  return (
    <>
      <PageTitle
        title="Recensioni"
        intro="La sezione Recensioni compare sul sito solo quando c'è almeno una recensione visibile."
      />

      <Fold summary={<span className="text-headline-sm">+ Nuova recensione</span>}>
        <ActionForm action={saveReview} submit="Aggiungi">
          <ReviewFields />
        </ActionForm>
      </Fold>

      <div className="mt-8 space-y-4">
        {reviews.map((r) => (
          <Fold
            key={r.id}
            summary={
              <div className="flex flex-wrap items-center gap-3">
                {r.photo && <img src={r.photo} alt="" className="size-10 object-cover" />}
                <span className="text-headline-sm">{r.name}</span>
                <span className="text-red">{"★".repeat(r.stars)}</span>
                <Status active={r.active} />
              </div>
            }
          >
            <ActionForm action={saveReview}>
              <ReviewFields r={r} />
            </ActionForm>
            <div className="mt-6 border-t border-line pt-6">
              <ActionForm action={deleteReview} submit="Elimina recensione" danger confirm={`Eliminare la recensione di ${r.name}?`}>
                <input type="hidden" name="id" value={r.id} />
              </ActionForm>
            </div>
          </Fold>
        ))}
      </div>
    </>
  );
}
