"use client";

import { useActionState } from "react";
import { login, type AuthState } from "../actions";
import { Alert, Field, Input, SubmitButton } from "@/components/ui/form";

export function LoginForm() {
  const [state, action] = useActionState<AuthState, FormData>(login, {});
  return (
    <form action={action} className="mt-8 space-y-4" noValidate>
      {state.error && <Alert>{state.error}</Alert>}
      <Field label="Email" error={state.fieldErrors?.email}>
        <Input name="email" type="email" autoComplete="email" placeholder="you@store.com" defaultValue={state.values?.email} invalid={!!state.fieldErrors?.email} required />
      </Field>
      <Field label="Password" error={state.fieldErrors?.password}>
        <Input name="password" type="password" autoComplete="current-password" placeholder="••••••••" invalid={!!state.fieldErrors?.password} required />
      </Field>
      <SubmitButton pendingText="Signing in…" className="w-full">
        Sign in
      </SubmitButton>
    </form>
  );
}
