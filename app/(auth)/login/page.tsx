import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">Welcome back</h1>
      <p className="mt-2 text-sm text-zinc-500">Sign in to manage your store&apos;s assistant.</p>
      <LoginForm />
      <p className="mt-8 text-center text-sm text-zinc-500">
        New to ShopBuddy?{" "}
        <Link href="/register" className="font-semibold text-violet-600 hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
