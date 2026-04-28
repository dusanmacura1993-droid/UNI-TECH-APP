"use client";

import { useActionState } from "react";
import { LogIn, ShieldCheck } from "lucide-react";
import { loginAction, type LoginState } from "@/app/actions/auth";

const initialState: LoginState = undefined;

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,#134e4a,transparent_45%),linear-gradient(135deg,#f4efe5,#dce8df_45%,#b7d9cb)] px-4 py-8">
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,118,110,0.07),transparent_35%,rgba(120,53,15,0.08))]" />
      <section className="relative w-full max-w-md rounded-[2rem] border border-white/60 bg-white/88 p-8 shadow-[0_24px_90px_rgba(15,23,42,0.16)] backdrop-blur">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-teal-700">
              UNI-TECH 021
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">
              Prijava za tim
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Interni pristup aplikaciji za stambene zajednice, naloge i istoriju
              izvedenih radova.
            </p>
          </div>
          <div className="rounded-2xl bg-teal-700 p-3 text-white">
            <ShieldCheck className="h-6 w-6" />
          </div>
        </div>

        <form action={action} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
            <input
              name="email"
              type="email"
              placeholder="admin@unitech021.rs"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Lozinka</span>
            <input
              name="password"
              type="password"
              placeholder="Unesite lozinku"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
            />
          </label>

          {state?.error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {state.error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-500"
          >
            <LogIn className="h-4 w-4" />
            {pending ? "Prijava..." : "Prijavi se"}
          </button>
        </form>

        <div className="mt-6 rounded-2xl bg-slate-900/95 px-4 py-4 text-sm text-slate-100">
          <p className="font-medium">Podrazumevani nalog</p>
          <p className="mt-2 font-mono text-xs text-slate-300">
            admin@unitech021.rs / Admin123!
          </p>
        </div>
      </section>
    </main>
  );
}
