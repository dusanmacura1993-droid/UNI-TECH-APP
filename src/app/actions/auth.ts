"use server";

import { redirect } from "next/navigation";
import { authenticateUser, createSession, destroySession } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";

export type LoginState =
  | {
      error?: string;
    }
  | undefined;

export async function loginAction(_state: LoginState, formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Neispravan unos.",
    };
  }

  const user = await authenticateUser(parsed.data.email, parsed.data.password);

  if (!user) {
    return {
      error: "Pogrešan email ili lozinka.",
    };
  }

  await createSession(user);
  redirect("/");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

