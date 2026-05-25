Boilerplate Next.js App Router — Implementation Plan

 Context

 Greenfield project at /home/andrei/VisualStudioProjects/boiler_next (directory is empty). Building a
 production-ready analytics dashboard boilerplate demonstrating clean architecture: repository pattern, state
 isolation between React Query and Zustand, SSR-safe charting, and a fully typed data pipeline from SQLite to UI.

 ---
 Execution Steps

 Step 1 — Scaffold & Config Files

 - package.json — all deps: next, react, typescript, tailwindcss, drizzle-orm, better-sqlite3,
 @tanstack/react-query, zustand, chart.js, react-chartjs-2, vitest, @testing-library/react, eslint, prettier,
 husky, lint-staged
 - tsconfig.json — strict mode, path aliases (@/* → ./src/*)
 - next.config.ts
 - tailwind.config.ts + postcss.config.js
 - .eslintrc.json + .prettierrc
 - .husky/pre-commit → runs lint-staged
 - drizzle.config.ts

 Step 2 — Database Layer (/src/db/)

 - schema.ts — ecommerce tables:
   - orders — id, created_at, status (pending/completed/refunded), total_cents (integer), customer_id
   - order_items — id, order_id, product_id, quantity, unit_price_cents
   - products — id, name, category, price_cents, stock
   - customers — id, email, name, created_at
   - analytics_metrics — id, date, value, metric_type (revenue/orders/sessions)
 - client.ts — global singleton Drizzle + better-sqlite3 instance (guards against hot-reload pooling)

 Step 3 — Repository Layer (/src/repositories/server/)

 - analyticsRepository.ts — getChartData(filter) — aggregated revenue/orders over time
 - ordersRepository.ts — getRecentOrders(), getOrderSummary() (total revenue, AOV, refund rate)
 - productsRepository.ts — getTopProducts() by revenue

 Step 4 — API Route (/src/app/api/analytics/route.ts)

 - GET handler: parse filter query param, call repository, return typed JSON

 Step 5 — Client State (/src/stores/)

 - uiStore.ts — Zustand store: dateRange: '7d'|'30d'|'90d', setDateRange action

     - uiStore.ts — Zustand store: dateRange: '7d'|'30d'|'90d', setDateRange action

     Step 6 — Composition Hook (/src/hooks/)

     - useAnalyticsData.ts — reads dateRange from Zustand, feeds it as React Query key + fetch param

     Step 7 — Components

     - src/components/ui/ — FilterBar.tsx (date range buttons), LoadingSpinner.tsx, ErrorMessage.tsx
     - src/components/features/AnalyticsChart.tsx — next/dynamic + ssr:false wrapper around react-chartjs-2 Line
     chart; consumes useAnalyticsData; handles loading/error/empty states

     Step 8 — App Shell

     - src/app/layout.tsx — ReactQueryProvider + global styles
     - src/app/page.tsx — renders FilterBar + AnalyticsChart
     - src/app/providers.tsx — QueryClient provider (client component)

     Step 9 — Seed Script

     - scripts/seed.ts — realistic ecommerce mock data:
       - ~50 products across categories (electronics, apparel, home goods)
       - ~200 customers with realistic names/emails
       - ~500 orders over the last 90 days with random statuses
       - order_items linking products to orders
       - pre-aggregated analytics_metrics rows (daily revenue, order count, session estimates) derived from the
     orders data

     Step 10 — Tests

     - vitest.config.ts — jsdom environment, path alias, setup file
     - src/test/setup.ts — RTL + cleanup
     - src/hooks/__tests__/useAnalyticsData.test.ts — mocks fetch + Zustand store, asserts loading/success/error
     states

     ---
     Verification

     1. npm install → zero errors
     2. npx drizzle-kit push → creates dev.db
     3. npx tsx scripts/seed.ts → seeds data
     4. npm run dev → dashboard loads at localhost:3000, chart renders, filter buttons switch date ranges
     5. npm test → all tests pass
     6. npm run lint → zero lint errors