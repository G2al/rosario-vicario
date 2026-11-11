import ActionForm from "@/components/admin/ActionForm";
import { Card, Check, Field, Fold, inputClass, PageTitle, Status, Thumb } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getResults, VIEWS } from "@/lib/content";
import { addView, createResult, deleteResult, deleteView, updateResult, updateView } from "../../actions";

function ViewSelect({ defaultValue }: { defaultValue?: string }) {
  return (
    <select name="view" defaultValue={defaultValue} className={inputClass}>
      {VIEWS.map((v) => (
        <option key={v} value={v}>
          {v[0].toUpperCase() + v.slice(1)}
        </option>
      ))}
    </select>
  );
}

const fileInput = `${inputClass} file:mr-3 file:border-0 file:bg-surface-alt file:px-3 file:py-1.5 file:text-ink`;

export default async function ResultsAdmin() {
  await requireAdmin();
  const results = await getResults(true);

  return (
    <>
      <PageTitle
        title="Prima / dopo"
        intro="Ogni trasformazione è un cliente con una o più viste (fronte, schiena, profilo). Le foto vanno caricate in verticale: vengono ridimensionate in automatico. Solo le trasformazioni visibili compaiono sul sito."
      />

      <Fold summary={<span className="text-headline-sm">+ Nuova trasformazione</span>}>
        <ActionForm action={createResult} submit="Aggiungi">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nome (solo per te)" hint="Es. Cliente G, Marco 2026">
              <input name="label" required className={inputClass} />
            </Field>
            <Field label="Vista">
              <ViewSelect />
            </Field>
            <Field label="Foto PRIMA">
              <input type="file" name="pre" accept="image/*" required className={fileInput} />
            </Field>
            <Field label="Foto DOPO">
              <input type="file" name="post" accept="image/*" required className={fileInput} />
            </Field>
            <Field label="Ordine" hint="Numero più basso = mostrato prima">
              <input type="number" name="sort" defaultValue={0} className={inputClass} />
            </Field>
            <Check name="active" label="Visibile sul sito" defaultChecked />
          </div>
        </ActionForm>
      </Fold>

      <div className="mt-8 space-y-4">
        {results.length === 0 && <p className="text-muted">Nessuna trasformazione.</p>}
        {results.map((r) => (
          <Fold
            key={r.id}
            summary={
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-headline-sm">{r.label}</span>
                <Status active={r.active} />
                <span className="text-sm text-muted">
                  {r.views.length} {r.views.length === 1 ? "vista" : "viste"} · ordine {r.sort}
                </span>
              </div>
            }
          >
            <ActionForm action={updateResult}>
              <input type="hidden" name="id" value={r.id} />
              <div className="grid gap-5 sm:grid-cols-3">
                <Field label="Nome">
                  <input name="label" defaultValue={r.label} required className={inputClass} />
                </Field>
                <Field label="Ordine">
                  <input type="number" name="sort" defaultValue={r.sort} className={inputClass} />
                </Field>
                <Check name="active" label="Visibile sul sito" defaultChecked={r.active} />
              </div>
            </ActionForm>

            <h3 className="mt-10 mb-4 text-label-wide text-silver">Viste</h3>
            <div className="grid gap-4 lg:grid-cols-2">
              {r.views.map((v) => (
                <Card key={v.id}>
                  <div className="grid grid-cols-2 gap-3">
                    <Thumb src={v.pre} label="Prima" />
                    <Thumb src={v.post} label="Dopo" />
                  </div>
                  <ActionForm action={updateView} submit="Salva vista" className="mt-5">
                    <input type="hidden" name="id" value={v.id} />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Vista">
                        <ViewSelect defaultValue={v.view} />
                      </Field>
                      <Field label="Ordine">
                        <input type="number" name="sort" defaultValue={v.sort} className={inputClass} />
                      </Field>
                      <Field label="Sostituisci PRIMA" hint="Lascia vuoto per non cambiarla">
                        <input type="file" name="pre" accept="image/*" className={fileInput} />
                      </Field>
                      <Field label="Sostituisci DOPO" hint="Lascia vuoto per non cambiarla">
                        <input type="file" name="post" accept="image/*" className={fileInput} />
                      </Field>
                    </div>
                  </ActionForm>
                  <ActionForm action={deleteView} submit="Elimina vista" danger confirm="Eliminare questa vista e le sue foto?" className="mt-3">
                    <input type="hidden" name="id" value={v.id} />
                  </ActionForm>
                </Card>
              ))}
            </div>

            <Card className="mt-4">
              <h3 className="mb-4 text-label-wide text-silver">+ Aggiungi una vista</h3>
              <ActionForm action={addView} submit="Aggiungi vista">
                <input type="hidden" name="result_id" value={r.id} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Vista">
                    <ViewSelect />
                  </Field>
                  <Field label="Ordine">
                    <input type="number" name="sort" defaultValue={r.views.length + 1} className={inputClass} />
                  </Field>
                  <Field label="Foto PRIMA">
                    <input type="file" name="pre" accept="image/*" required className={fileInput} />
                  </Field>
                  <Field label="Foto DOPO">
                    <input type="file" name="post" accept="image/*" required className={fileInput} />
                  </Field>
                </div>
              </ActionForm>
            </Card>

            <div className="mt-8 border-t border-line pt-6">
              <ActionForm
                action={deleteResult}
                submit="Elimina trasformazione"
                danger
                confirm={`Eliminare "${r.label}" con tutte le sue foto? L'operazione non si può annullare.`}
              >
                <input type="hidden" name="id" value={r.id} />
              </ActionForm>
            </div>
          </Fold>
        ))}
      </div>
    </>
  );
}
