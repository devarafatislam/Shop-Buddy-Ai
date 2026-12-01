import type { Metadata } from "next";
import { headers } from "next/headers";
import { requireShop } from "@/lib/auth/dal";
import { Card, CardTitle, PageHeader } from "@/components/dashboard/page-header";
import { CopyBlock } from "@/components/dashboard/copy-block";
import { rotatePublicKey } from "../actions";
import { ensureShopSlug } from "@/lib/shops";
import { SettingsForm } from "./settings-form";

// Reads the signed-in session on every request.
export const instant = false;

export const metadata: Metadata = { title: "Install" };

async function appOrigin() {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export default async function InstallPage() {
  const { shop } = await requireShop();
  const origin = await appOrigin();
  const portalUrl = `${origin}/s/${await ensureShopSlug(shop)}`;
  const snippet = `<script src="${origin}/widget.js" data-key="${shop.publicKey}" defer></script>`;
  const reactSnippet = `// app/layout.tsx (Next.js) or index.html
import Script from "next/script";

<Script src="${origin}/widget.js" data-key="${shop.publicKey}" strategy="lazyOnload" />`;

  return (
    <>
      <PageHeader title="Install on your website" description="Add one line before the closing </body> tag. Works with Shopify, WooCommerce, WordPress, Wix and custom sites." />

      <div className="space-y-6">
        <Card>
          <CardTitle description="Paste this into your site's HTML. The chat bubble appears bottom-right.">1. Add the widget</CardTitle>
          <CopyBlock code={snippet} />
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer font-medium text-zinc-600 dark:text-zinc-300">Using React / Next.js?</summary>
            <div className="mt-3"><CopyBlock code={reactSnippet} /></div>
          </details>
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-zinc-50 px-4 py-3 text-sm dark:bg-white/5">
            <span className="text-zinc-500">Public key</span>
            <code className="font-mono text-xs">{shop.publicKey}</code>
            <form action={rotatePublicKey} className="ml-auto">
              <button className="text-xs font-medium text-rose-600 hover:underline">Rotate key</button>
            </form>
          </div>
          <p className="mt-2 text-xs text-zinc-500">Rotating the key breaks the old snippet immediately — update your site afterwards.</p>
        </Card>

        <Card>
          <CardTitle description="Only these domains can show your widget. Leave empty while testing.">2. Lock it to your domain</CardTitle>
          <SettingsForm
            defaults={{
              name: shop.name,
              website: shop.website,
              currency: shop.currency,
              allowedDomains: shop.allowedDomains.join("\n"),
            }}
          />
        </Card>

        <Card>
          <CardTitle description="A hosted page where your customers sign in with their email or phone and chat about their own orders. Link it from your site's “Help” or “Track order” menu.">
            Customer portal
          </CardTitle>
          <CopyBlock code={portalUrl} />
          <a href={portalUrl} target="_blank" className="mt-3 inline-block text-sm font-medium text-violet-600 hover:underline">
            Open customer portal →
          </a>
        </Card>

        <Card>
          <CardTitle>3. Preview</CardTitle>
          <p className="text-sm text-zinc-500">
            Open{" "}
            <a href={`/embed/${shop.publicKey}`} target="_blank" className="font-medium text-violet-600 hover:underline">
              the hosted chat page
            </a>{" "}
            to see exactly what loads inside the widget.
          </p>
        </Card>
      </div>
    </>
  );
}
