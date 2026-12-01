import "server-only";
import type { Filter, ObjectId } from "mongodb";
import { collections } from "@/lib/db/collections";
import type { DemoOrderDoc, DemoProductDoc } from "@/lib/db/types";
import type { Order, Product, ShopDataSource } from "@/lib/datasource/types";
import { escapeRegex, phoneTailRegex } from "@/lib/datasource/utils";

function toOrder(o: DemoOrderDoc): Order {
  return {
    orderNumber: o.orderNumber,
    email: o.customerEmail,
    phone: o.customerPhone,
    status: o.status,
    total: o.total,
    items: o.items,
    eta: o.eta,
    createdAt: o.createdAt.toISOString(),
  };
}

/** Demo catalogue stored in the platform database, scoped per shop. */
export function demoDataSource(shopId: ObjectId): ShopDataSource {
  return {
    async searchProducts({ query, category, maxPrice, limit = 8 }) {
      const { demoProducts } = await collections();
      const filter: Filter<DemoProductDoc> = { shopId };
      if (query?.trim()) {
        const words = query.trim().split(/\s+/).slice(0, 6).map(escapeRegex);
        const rx = new RegExp(words.join("|"), "i");
        filter.$or = [{ name: rx }, { description: rx }, { category: rx }, { sku: rx }];
      }
      if (category) filter.category = new RegExp(`^${escapeRegex(category)}$`, "i");
      if (maxPrice != null) filter.price = { $lte: maxPrice };
      const docs = await demoProducts.find(filter).sort({ stock: -1 }).limit(limit).toArray();
      return docs.map(
        (d): Product => ({
          id: String(d._id),
          sku: d.sku,
          name: d.name,
          description: d.description,
          price: d.price,
          stock: d.stock,
          inStock: d.stock > 0,
          category: d.category,
          image: d.image,
          url: d.url,
        }),
      );
    },

    async listCategories() {
      const { demoProducts } = await collections();
      return (await demoProducts.distinct("category", { shopId })).filter(Boolean).sort();
    },

    async getOrder(orderNumber) {
      const { demoOrders } = await collections();
      const o = await demoOrders.findOne({
        shopId,
        orderNumber: new RegExp(`^${escapeRegex(orderNumber.trim())}$`, "i"),
      });
      return o ? toOrder(o) : null;
    },

    async listOrdersByContact({ email, phone }, limit = 10) {
      const or: Filter<DemoOrderDoc>[] = [];
      if (email) or.push({ customerEmail: new RegExp(`^${escapeRegex(email.trim())}$`, "i") });
      const rx = phone ? phoneTailRegex(phone) : null;
      if (rx) or.push({ customerPhone: rx });
      if (!or.length) return [];
      const { demoOrders } = await collections();
      const docs = await demoOrders.find({ shopId, $or: or }).sort({ createdAt: -1 }).limit(limit).toArray();
      return docs.map(toOrder);
    },
  };
}
