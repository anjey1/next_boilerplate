import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { orderItems, orders, products } from "@/db/schema";

export interface TopProduct {
  id: number;
  name: string;
  category: string;
  totalRevenueCents: number;
  unitsSold: number;
}

export const productsRepository = {
  async getTopProducts(limit = 5): Promise<TopProduct[]> {
    const rows = await db
      .select({
        id: products.id,
        name: products.name,
        category: products.category,
        totalRevenueCents: sql<number>`SUM(${orderItems.quantity} * ${orderItems.unitPriceCents})`,
        unitsSold: sql<number>`SUM(${orderItems.quantity})`,
      })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(eq(orders.status, "completed"))
      .groupBy(products.id)
      .orderBy(desc(sql`SUM(${orderItems.quantity} * ${orderItems.unitPriceCents})`))
      .limit(limit);

    return rows;
  },
};
