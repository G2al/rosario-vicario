import type { Metadata } from "next";
import { redirect } from "next/navigation";
import ActionForm from "@/components/admin/ActionForm";
import { inputClass } from "@/components/admin/ui";
import { LogoMark } from "@/components/ui";
import { isAdmin } from "@/lib/auth";
import { login } from "../actions";

export const metadata: Metadata = { title: "Accesso — Pannello", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");

  return (
    <main className="gutter flex min-h-svh items-center justify-center">
      <div className="w-full max-w-[380px]">
        <LogoMark className="h-10 w-auto" />
        <h1 className="mt-8 text-headline-md">Pannello di gestione</h1>
        <p className="mt-2 text-muted">Inserisci il codice di accesso.</p>
        <ActionForm action={login} submit="Entra" className="mt-8">
          <input
            type="password"
            name="code"
            required
            autoFocus
            autoComplete="current-password"
            aria-label="Codice di accesso"
            placeholder="Codice"
            className={`${inputClass} h-[52px] text-lg`}
          />
        </ActionForm>
      </div>
    </main>
  );
}
