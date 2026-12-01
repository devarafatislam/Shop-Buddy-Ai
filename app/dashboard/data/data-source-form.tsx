"use client";

import { useActionState } from "react";
import type { OrderFieldMap, ProductFieldMap } from "@/lib/db/types";
import { saveDataSource, testDataSource, type ActionState } from "../actions";
import { Alert, Field, Input } from "@/components/ui/form";
import { Card, CardTitle } from "@/components/dashboard/page-header";

export type DataSourceDefaults = {
  connected: boolean;
  uriHint: string;
  dbName: string;
  productsCollection: string;
  ordersCollection: string;
  productFields: ProductFieldMap;
  orderFields: OrderFieldMap;
};

const PRODUCT_LABELS: Record<keyof ProductFieldMap, string> = {
  name: "Name *", description: "Description", price: "Price", stock: "Stock qty",
  category: "Category", sku: "SKU", image: "Image URL", url: "Product page URL",
};
const ORDER_LABELS: Record<keyof OrderFieldMap, string> = {
  orderNumber: "Order number *", email: "Customer email", phone: "Customer phone", status: "Status",
  total: "Total", items: "Items array", eta: "Delivery ETA", createdAt: "Created at",
};

export function DataSourceForm({ defaults }: { defaults: DataSourceDefaults }) {
  const [testState, testAction, testing] = useActionState<ActionState, FormData>(testDataSource, {});
  const [saveState, saveAction, saving] = useActionState<ActionState, FormData>(saveDataSource, {});
  const fe = { ...testState.fieldErrors, ...saveState.fieldErrors };
  const busy = testing || saving;
  const result = saving ? null : saveState.ok || saveState.error ? saveState : testState;

  return (
    <form className="space-y-6">
      <Card>
        <CardTitle description="Credentials are encrypted with AES-256 and never shown again. Use a read-only database user.">
          Connect MongoDB
        </CardTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field
              label="Connection string"
              error={fe.uri}
              hint={defaults.connected ? `Saved: ${defaults.uriHint} — leave blank to keep it.` : "Atlas → Connect → Drivers. e.g. mongodb+srv://user:pass@cluster0.xxxx.mongodb.net"}
            >
              <Input name="uri" type="password" autoComplete="off" placeholder={defaults.connected ? "••••••••••••••••" : "mongodb+srv://…"} invalid={!!fe.uri} />
            </Field>
          </div>
          <Field label="Database name" error={fe.dbName}>
            <Input name="dbName" defaultValue={defaults.dbName} placeholder="mystore" invalid={!!fe.dbName} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Products collection" error={fe.productsCollection}>
              <Input name="productsCollection" defaultValue={defaults.productsCollection} invalid={!!fe.productsCollection} />
            </Field>
            <Field label="Orders collection" error={fe.ordersCollection}>
              <Input name="ordersCollection" defaultValue={defaults.ordersCollection} invalid={!!fe.ordersCollection} />
            </Field>
          </div>
        </div>
      </Card>

      <Card>
        <CardTitle description="Tell the bot which field in your documents holds each value. Nested fields work with dots, e.g. pricing.sale. Leave blank if you don't have it.">
          Field mapping
        </CardTitle>
        <div className="grid gap-8 lg:grid-cols-2">
          <FieldGroup title="Products" prefix="p_" labels={PRODUCT_LABELS} values={defaults.productFields} errors={fe} />
          <FieldGroup title="Orders" prefix="o_" labels={ORDER_LABELS} values={defaults.orderFields} errors={fe} />
        </div>
      </Card>

      {result?.ok && <Alert tone="success">{result.message}</Alert>}
      {result?.error && <Alert>{result.error}</Alert>}

      <div className="flex flex-wrap items-center gap-3">
        <button
          formAction={testAction}
          disabled={busy}
          className="rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold transition hover:bg-zinc-50 disabled:opacity-60 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"
        >
          {testing ? "Testing…" : "Test connection"}
        </button>
        <button
          formAction={saveAction}
          name="mode"
          value="mongodb"
          disabled={busy}
          className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:brightness-110 disabled:opacity-60"
        >
          {saving ? "Connecting…" : defaults.connected ? "Save changes" : "Save & go live"}
        </button>
        {defaults.connected && (
          <button
            formAction={saveAction}
            name="mode"
            value="demo"
            disabled={busy}
            className="ml-auto text-sm font-medium text-zinc-500 underline-offset-4 hover:text-rose-600 hover:underline"
          >
            Switch back to demo data
          </button>
        )}
      </div>
    </form>
  );
}

function FieldGroup<T extends Record<string, string>>({
  title,
  prefix,
  labels,
  values,
  errors,
}: {
  title: string;
  prefix: string;
  labels: Record<keyof T, string>;
  values: T;
  errors: Record<string, string>;
}) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold">{title}</h3>
      <div className="grid grid-cols-2 gap-3">
        {(Object.keys(labels) as (keyof T & string)[]).map((key) => (
          <Field key={key} label={labels[key]} error={errors[`${prefix}${key}`]}>
            <Input name={`${prefix}${key}`} defaultValue={values[key]} className="font-mono text-xs" invalid={!!errors[`${prefix}${key}`]} />
          </Field>
        ))}
      </div>
    </div>
  );
}
