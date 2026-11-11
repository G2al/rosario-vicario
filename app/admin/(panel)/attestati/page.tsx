import ActionForm from "@/components/admin/ActionForm";
import { Check, Field, Fold, inputClass, PageTitle, Status } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getCertifications, type Certification } from "@/lib/content";
import { deleteCertification, saveCertification } from "../../actions";

const fileInput = `${inputClass} file:mr-3 file:border-0 file:bg-surface-alt file:px-3 file:py-1.5 file:text-ink`;

/* eslint-disable @next/next/no-img-element */
function CertFields({ c }: { c?: Certification }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label="Titolo" hint="Es. Personal Trainer 3° livello">
        <input name="title" defaultValue={c?.title} required className={inputClass} />
      </Field>
      <Field label="Ente" hint="Es. ASI · riconosciuto CONI">
        <input name="issuer" defaultValue={c?.issuer} required className={inputClass} />
      </Field>
      <Field label="Anno" hint="Es. 2025 (oppure una parola, es. Europa)">
        <input name="year" defaultValue={c?.year} className={inputClass} />
      </Field>
      <Field label={c?.image ? "Sostituisci scansione" : "Scansione dell'attestato"} hint="Senza scansione la voce non è cliccabile">
        <input type="file" name="image" accept="image/*" className={fileInput} />
      </Field>
      <Field label="Ordine" hint="Numero più basso = mostrato prima">
        <input type="number" name="sort" defaultValue={c?.sort ?? 0} className={inputClass} />
      </Field>
      <div>
        <Check name="active" label="Visibile sul sito" defaultChecked={c ? c.active : true} />
        {c?.image && <Check name="remove_image" label="Rimuovi la scansione" />}
      </div>
      {c?.image && <img src={c.image} alt="" className="max-h-56 w-auto bg-white object-contain sm:col-span-2" />}
    </div>
  );
}

export default async function CertificationsAdmin() {
  await requireAdmin();
  const certs = await getCertifications(true);

  return (
    <>
      <PageTitle
        title="Attestati"
        intro="Ogni voce compare nella sezione Formazione; se ha una scansione, cliccandola si apre l'attestato. Il numero di certificazioni nella sezione Chi sono si aggiorna da solo."
      />

      <Fold summary={<span className="text-headline-sm">+ Nuovo attestato</span>}>
        <ActionForm action={saveCertification} submit="Aggiungi">
          <CertFields />
        </ActionForm>
      </Fold>

      <div className="mt-8 space-y-4">
        {certs.map((c) => (
          <Fold
            key={c.id}
            summary={
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-headline-sm">{c.title}</span>
                <span className="text-sm text-muted">
                  {c.issuer} · {c.year}
                </span>
                <Status active={c.active} />
              </div>
            }
          >
            <ActionForm action={saveCertification}>
              <CertFields c={c} />
            </ActionForm>
            <div className="mt-6 border-t border-line pt-6">
              <ActionForm action={deleteCertification} submit="Elimina attestato" danger confirm={`Eliminare "${c.title}"?`}>
                <input type="hidden" name="id" value={c.id} />
              </ActionForm>
            </div>
          </Fold>
        ))}
      </div>
    </>
  );
}
