"use client";

import { useActionState, type ReactNode } from "react";

export type ActionResult = { ok: boolean; msg: string } | null;
type Action = (state: ActionResult, data: FormData) => Promise<ActionResult>;

/** Form del pannello: invia una server action e mostra l'esito accanto al bottone. */
export default function ActionForm({
  action,
  children,
  submit = "Salva",
  confirm,
  danger = false,
  className = "",
}: {
  action: Action;
  children?: ReactNode;
  submit?: string;
  confirm?: string;
  danger?: boolean;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className={className}
    >
      {children}
      <div className={`flex flex-wrap items-center gap-4 ${children ? "mt-5" : ""}`}>
        <button
          type="submit"
          disabled={pending}
          className={`h-11 px-5 text-label-md transition-colors duration-150 disabled:opacity-50 ${
            danger
              ? "border border-line-strong text-muted hover:border-red hover:text-red"
              : "bg-red text-white hover:bg-red-hover"
          }`}
        >
          {pending ? "Attendi…" : submit}
        </button>
        {state && !pending && (
          <span role="status" className={`text-sm ${state.ok ? "text-[#4ade80]" : "text-red-hover"}`}>
            {state.msg}
          </span>
        )}
      </div>
    </form>
  );
}
