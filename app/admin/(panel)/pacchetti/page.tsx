import ActionForm from "@/components/admin/ActionForm";
import { Check, Field, Fold, inputClass, PageTitle, Status } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { CATEGORIES, getPlans, type Plan } from "@/lib/content";
import { pricingTabs } from "@/lib/site";
import { deletePlan, savePlan } from "../../actions";

function PlanFields({ p }: { p?: Plan }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Field label="Tipo">
        <select name="category" defaultValue={p?.category ?? "singolo"} className={inputClass}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {pricingTabs[c].label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Allenamenti/settimana" hint="Ignorato per il Coaching">
        <select name="frequency" defaultValue={p?.frequency ?? 3} className={inputClass}>
          <option value="3">3 a settimana</option>
          <option value="2">2 a settimana</option>
        </select>
      </Field>
      <Field label="Nome" hint="Es. Mensile, 3 mesi, Basic">
        <input name="name" defaultValue={p?.name} required className={inputClass} />
      </Field>
      <Field label="Prezzo (€)">
        <input type="number" name="price" min={0} defaultValue={p?.price} required className={inputClass} />
      </Field>
      <Field label="Dicitura accanto al prezzo" hint="Es. /mese, totale, 6–8 settimane">
        <input name="unit" defaultValue={p?.unit} className={inputClass} />
      </Field>
      <Field label="Risparmio (€)" hint="Facoltativo: mostra «Risparmi X€»">
        <input type="number" name="savings" min={0} defaultValue={p?.savings ?? ""} className={inputClass} />
      </Field>
      <Field label="Nota sotto il prezzo" hint="Es. 200€ al mese · pagabile in 2 rate" className="sm:col-span-2">
        <input name="note" defaultValue={p?.note ?? ""} className={inputClass} />
      </Field>
      <Field label="Cosa include (una voce per riga)" className="sm:col-span-2">
        <textarea name="features" defaultValue={p?.features.join("\n")} required rows={5} className={inputClass} />
      </Field>
      <Field label="Messaggio WhatsApp precompilato" hint="Se vuoto viene generato in automatico" className="sm:col-span-2">
        <textarea name="message" defaultValue={p?.message} rows={5} className={inputClass} />
      </Field>
      <Field label="Ordine">
        <input type="number" name="sort" defaultValue={p?.sort ?? 0} className={inputClass} />
      </Field>
      <div className="lg:col-span-3">
        <Check name="featured" label="In evidenza (bordo rosso e badge)" defaultChecked={p?.featured} />
        <Check name="active" label="Visibile sul sito" defaultChecked={p ? p.active : true} />
      </div>
    </div>
  );
}

export default async function PlansAdmin() {
  await requireAdmin();
  const plans = await getPlans(true);

  return (
    <>
      <PageTitle
        title="Pacchetti e prezzi"
        intro="Sul sito i pacchetti sono divisi per tipo (Singolo, Coppia, Coaching) e, per Singolo e Coppia, per allenamenti a settimana. Di solito per ogni combinazione ci sono due pacchetti: Mensile e 3 mesi."
      />

      <Fold summary={<span className="text-headline-sm">+ Nuovo pacchetto</span>}>
        <ActionForm action={savePlan} submit="Aggiungi">
          <PlanFields />
        </ActionForm>
      </Fold>

      {CATEGORIES.map((c) => {
        const list = plans.filter((p) => p.category === c);
        if (list.length === 0) return null;
        return (
          <section key={c} className="mt-12">
            <h2 className="mb-4 text-headline-md">{pricingTabs[c].label}</h2>
            <div className="space-y-4">
              {list.map((p) => (
                <Fold
                  key={p.id}
                  summary={
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-headline-sm">
                        {p.name}
                        {p.frequency ? ` · ${p.frequency}x/sett.` : ""}
                      </span>
                      <span className="font-display text-xl">{p.price}€</span>
                      {p.featured && <span className="text-label-md text-red">In evidenza</span>}
                      <Status active={p.active} />
                    </div>
                  }
                >
                  <ActionForm action={savePlan}>
                    <PlanFields p={p} />
                  </ActionForm>
                  <div className="mt-6 border-t border-line pt-6">
                    <ActionForm action={deletePlan} submit="Elimina pacchetto" danger confirm={`Eliminare il pacchetto "${p.name}"?`}>
                      <input type="hidden" name="id" value={p.id} />
                    </ActionForm>
                  </div>
                </Fold>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
