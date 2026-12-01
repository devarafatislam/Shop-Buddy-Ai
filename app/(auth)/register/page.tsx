import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">Create your AI assistant</h1>
      <p className="mt-2 text-sm text-zinc-500">Free forever on the Starter plan. No credit card.</p>
      <RegisterForm />
      <p className="mt-8 text-center text-sm text-zinc-500">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-violet-600 hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
