import type { Metadata } from "next";
import { requireShop } from "@/lib/auth/dal";
import { collections } from "@/lib/db/collections";
import { DEFAULT_ORDER_FIELDS, DEFAULT_PRODUCT_FIELDS } from "@/lib/datasource/types";
import { Card, CardTitle, PageHeader } from "@/components/dashboard/page-header";
import { resetDemoData } from "../actions";
import { DataSourceForm, type DataSourceDefaults } from "./data-source-form";

// Reads the signed-in session on every request.
export const instant = false;

export const metadata: Metadata = { title: "Data source" };

export default async function DataPage() {
  const { shop } = await requireShop();
  const ds = shop.dataSource;

  const defaults: DataSourceDefaults =
    ds.type === "mongodb"
      ? {
          connected: true,
          uriHint: ds.uriHint,
          dbName: ds.dbName,
          productsCollection: ds.products.collection,
          ordersCollection: ds.orders.collection,
          productFields: ds.products.fields,
          orderFields: ds.orders.fields,
        }
      : {
          connected: false,
          uriHint: "",
          dbName: "",
          productsCollection: "products",
          ordersCollection: "orders",
          productFields: DEFAULT_PRODUCT_FIELDS,
          orderFields: DEFAULT_ORDER_FIELDS,
        };

  const { demoProducts, demoOrders } = await collections();
  const [products, orders] =
    ds.type === "demo"
      ? await Promise.all([
          demoProducts.find({ shopId: shop._id }).sort({ category: 1 }).limit(20).toArray(),
          demoOrders.find({ shopId: shop._id }).sort({ createdAt: -1 }).limit(10).toArray(),
        ])
      : [[], []];

  return (
    <>
      <PageHeader
        title="Data source"
        description="Where your bot reads products and orders from. Switch from demo data to your live store at any time."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <ModeCard
          active={ds.type === "demo"}
          title="Demo data"
          body="A sample gadget store with 15 products and 5 orders. Perfect for testing."
        />
        <ModeCard
          active={ds.type === "mongodb"}
          title="Your MongoDB"
          body={ds.type === "mongodb" ? `Live — reading from ${ds.uriHint} / ${ds.dbName}` : "Connect your store's MongoDB (Atlas or self-hosted). Read-only."}
        />
      </div>

      <DataSourceForm defaults={defaults} />

      {ds.type === "demo" && (
        <Card className="mt-6">
          <div className="flex items-start justify-between gap-4">
            <CardTitle description="What the bot currently knows. Use these orders to test tracking.">Demo catalogue</CardTitle>
            <form action={resetDemoData}>
              <button className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:border-white/10 dark:hover:bg-white/5">
                Reset demo data
              </button>
            </form>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-zinc-500">
                  <tr><th className="py-2">Product</th><th>Price</th><th>Stock</th></tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {products.map((p) => (
                    <tr key={p.sku}>
                      <td className="py-2 pr-2">{p.name}<span className="block text-xs text-zinc-400">{p.category}</span></td>
                      <td>${p.price}</td>
                      <td className={p.stock === 0 ? "text-rose-500" : ""}>{p.stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-zinc-500">
                  <tr><th className="py-2">Order</th><th>Customer</th><th>Status</th></tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/10">
                  {orders.map((o) => (
                    <tr key={o.orderNumber}>
                      <td className="py-2 font-mono text-xs">{o.orderNumber}</td>
                      <td className="text-xs">{o.customerEmail}<span className="block text-zinc-400">{o.customerPhone}</span></td>
                      <td className="text-xs capitalize">{o.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      )}
    </>
  );
}

function ModeCard({ active, title, body }: { active: boolean; title: string; body: string }) {
  return (
    <div className={`rounded-2xl border p-5 ${active ? "border-violet-500 bg-violet-500/5 ring-4 ring-violet-500/10" : "border-black/5 bg-white dark:border-white/10 dark:bg-white/[0.03]"}`}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{title}</h3>
        {active && <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[11px] font-semibold text-white">Active</span>}
      </div>
      <p className="mt-1 text-sm text-zinc-500">{body}</p>
    </div>
  );
}
