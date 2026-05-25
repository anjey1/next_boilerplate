import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "../src/db/schema";

const client = createClient({ url: "file:./dev.db" });
const db = drizzle(client, { schema });

const CATEGORIES = ["Electronics", "Apparel", "Home & Garden", "Sports", "Beauty"];

const PRODUCT_NAMES: Record<string, string[]> = {
  Electronics: ["Wireless Headphones", "Bluetooth Speaker", "USB-C Hub", "Mechanical Keyboard", "Webcam HD", "Smart Watch", "Portable Charger", "LED Monitor", "Gaming Mouse", "Laptop Stand"],
  Apparel: ["Classic T-Shirt", "Slim Fit Jeans", "Hoodie", "Running Shoes", "Leather Belt", "Wool Socks", "Baseball Cap", "Windbreaker", "Yoga Pants", "Polo Shirt"],
  "Home & Garden": ["Scented Candle", "Throw Pillow", "Bamboo Cutting Board", "Coffee Mug", "Plant Pot", "Wall Clock", "Desk Lamp", "Storage Basket", "Shower Curtain", "Picture Frame"],
  Sports: ["Resistance Bands", "Yoga Mat", "Water Bottle", "Foam Roller", "Jump Rope", "Dumbbell Set", "Gym Bag", "Running Belt", "Protein Shaker", "Knee Sleeve"],
  Beauty: ["Face Serum", "Lip Balm", "Hand Cream", "Shampoo Bar", "Mascara", "Toner Mist", "Sunscreen SPF50", "Eye Cream", "Body Scrub", "Nail Polish"],
};

const FIRST_NAMES = ["Alice", "Bob", "Carol", "David", "Eva", "Frank", "Grace", "Henry", "Iris", "Jack",
  "Karen", "Leo", "Mia", "Nathan", "Olivia", "Paul", "Quinn", "Rachel", "Sam", "Tina",
  "Uma", "Victor", "Wendy", "Xander", "Yara", "Zack", "Amy", "Brian", "Clara", "Dan"];

const LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Wilson", "Moore", "Taylor", "Anderson", "Thomas", "Jackson", "White", "Harris",
  "Martin", "Thompson", "Young", "Allen", "King", "Scott", "Green", "Baker", "Adams"];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function isoDate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().replace("T", " ").slice(0, 19);
}

function isoDay(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

async function seed() {
  console.log("Seeding database...");

  // Products
  const productRows: schema.NewProduct[] = [];
  for (const category of CATEGORIES) {
    for (const name of PRODUCT_NAMES[category]) {
      productRows.push({
        name,
        category,
        priceCents: randomInt(499, 19999),
        stock: randomInt(0, 200),
      });
    }
  }
  await db.insert(schema.products).values(productRows);
  const allProducts = await db.select().from(schema.products);
  console.log(`  Inserted ${allProducts.length} products`);

  // Customers
  const customerRows: schema.NewCustomer[] = [];
  const emailSet = new Set<string>();
  while (customerRows.length < 200) {
    const first = randomItem(FIRST_NAMES);
    const last = randomItem(LAST_NAMES);
    const email = `${first.toLowerCase()}.${last.toLowerCase()}${randomInt(1, 99)}@example.com`;
    if (emailSet.has(email)) continue;
    emailSet.add(email);
    customerRows.push({
      name: `${first} ${last}`,
      email,
      createdAt: isoDate(randomInt(90, 365)),
    });
  }
  await db.insert(schema.customers).values(customerRows);
  const allCustomers = await db.select().from(schema.customers);
  console.log(`  Inserted ${allCustomers.length} customers`);

  // Orders + order items
  const STATUSES: schema.NewOrder["status"][] = ["completed", "completed", "completed", "pending", "refunded"];
  const dailyRevenue: Record<string, number> = {};
  const dailyOrders: Record<string, number> = {};

  for (let i = 0; i < 500; i++) {
    const daysAgo = randomInt(0, 89);
    const customer = randomItem(allCustomers);
    const status = randomItem(STATUSES);
    const itemCount = randomInt(1, 4);
    const items = Array.from({ length: itemCount }, () => ({
      product: randomItem(allProducts),
      qty: randomInt(1, 3),
    }));
    const totalCents = items.reduce((sum, { product, qty }) => sum + product.priceCents * qty, 0);

    const [order] = await db
      .insert(schema.orders)
      .values({ customerId: customer.id, status, totalCents, createdAt: isoDate(daysAgo) })
      .returning();

    await db.insert(schema.orderItems).values(
      items.map(({ product, qty }) => ({
        orderId: order.id,
        productId: product.id,
        quantity: qty,
        unitPriceCents: product.priceCents,
      })),
    );

    if (status === "completed") {
      const day = isoDay(daysAgo);
      dailyRevenue[day] = (dailyRevenue[day] ?? 0) + totalCents;
      dailyOrders[day] = (dailyOrders[day] ?? 0) + 1;
    }
  }
  console.log("  Inserted 500 orders with items");

  // Analytics metrics (daily aggregates)
  const metricRows: schema.NewAnalyticsMetric[] = [];
  for (let d = 0; d < 90; d++) {
    const day = isoDay(d);
    metricRows.push({ date: day, value: dailyRevenue[day] ?? 0, metricType: "revenue" });
    metricRows.push({ date: day, value: dailyOrders[day] ?? 0, metricType: "orders" });
    metricRows.push({ date: day, value: randomInt(80, 600), metricType: "sessions" });
  }
  await db.insert(schema.analyticsMetrics).values(metricRows);
  console.log(`  Inserted ${metricRows.length} analytics metric rows`);

  console.log("Done.");
  client.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
