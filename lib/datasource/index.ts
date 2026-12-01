import "server-only";
import type { ShopDoc } from "@/lib/db/types";
import { decryptSecret } from "@/lib/crypto";
import { demoDataSource } from "@/lib/datasource/demo";
import { mongoDataSource } from "@/lib/datasource/mongodb";
import type { ShopDataSource } from "@/lib/datasource/types";

/**
 * Picks where a shop's products and orders come from. Switching a shop from the
 * demo catalogue to its real store is only a matter of saving a connection string
 * (plus field names) in Dashboard → Data source.
 */
export function getDataSource(shop: ShopDoc): ShopDataSource {
  const ds = shop.dataSource;
  if (ds.type === "mongodb") {
    return mongoDataSource({
      uri: decryptSecret(ds.uriEncrypted),
      dbName: ds.dbName,
      products: ds.products,
      orders: ds.orders,
    });
  }
  return demoDataSource(shop._id);
}

export type { ShopDataSource, Product, Order } from "@/lib/datasource/types";
