import ActionForm from "@/components/admin/ActionForm";
import { Card, Field, inputClass, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { changeCode } from "../../actions";

export default async function SettingsAdmin() {
  await requireAdmin();

  return (
    <>
      <PageTitle title="Impostazioni" intro="Cambia il codice di accesso al pannello. Minimo 6 caratteri." />
      <Card className="max-w-[480px]">
        <ActionForm action={changeCode} submit="Cambia codice">
          <div className="space-y-5">
            <Field label="Codice attuale">
              <input type="password" name="current" required autoComplete="current-password" className={inputClass} />
            </Field>
            <Field label="Nuovo codice">
              <input type="password" name="next" required minLength={6} autoComplete="new-password" className={inputClass} />
            </Field>
            <Field label="Ripeti il nuovo codice">
              <input type="password" name="confirm" required minLength={6} autoComplete="new-password" className={inputClass} />
            </Field>
          </div>
        </ActionForm>
      </Card>
    </>
  );
}
