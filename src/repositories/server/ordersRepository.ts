import "server-only";
import { desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { customers, orders } from "@/db/schema";

export interface RecentOrder {
  id: number;
  customerName: string;
  status: "pending" | "completed" | "refunded";
  totalCents: number;
  createdAt: string;
}

export interface OrderSummary {
  totalRevenueCents: number;
  totalOrders: number;
  avgOrderValueCents: number;
  refundRate: number;
}

export const ordersRepository = {
  async getRecentOrders(limit = 10): Promise<RecentOrder[]> {
    const rows = await db
      .select({
        id: orders.id,
        customerName: customers.name,
        status: orders.status,
        totalCents: orders.totalCents,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .orderBy(desc(orders.createdAt))
      .limit(limit);

    return rows;
  },

  async getOrderSummary(startDate: string): Promise<OrderSummary> {
    const [result] = await db
      .select({
        totalRevenueCents: sql<number>`SUM(CASE WHEN ${orders.status} != 'refunded' THEN ${orders.totalCents} ELSE 0 END)`,
        totalOrders: sql<number>`COUNT(*)`,
        refundedOrders: sql<number>`SUM(CASE WHEN ${orders.status} = 'refunded' THEN 1 ELSE 0 END)`,
      })
      .from(orders)
      .where(gte(orders.createdAt, startDate));

    const totalRevenueCents = result?.totalRevenueCents ?? 0;
    const totalOrders = result?.totalOrders ?? 0;
    const refundedOrders = result?.refundedOrders ?? 0;

    return {
      totalRevenueCents,
      totalOrders,
      avgOrderValueCents: totalOrders > 0 ? Math.round(totalRevenueCents / totalOrders) : 0,
      refundRate: totalOrders > 0 ? refundedOrders / totalOrders : 0,
    };
  },
};
