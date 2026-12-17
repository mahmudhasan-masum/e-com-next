
import { Suspense } from "react";
import { connection } from "next/server";
import {
  Package,
  Plus,
  Mail,
  ArrowUpRight,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

import { getProductsWithRange } from "@/utils/db/getProducts";

const quickActions = [
  {
    title: "Add New Product",
    description: "Create a new product",
    icon: Plus,
    href: "/back-end/products/create",
    color: "bg-blue-600",
  },
  {
    title: "Send Email",
    description: "Send email to customers",
    icon: Mail,
    href: "/back-end/email",
    color: "bg-purple-600",
  },
];

async function DashboardContent() {
  await connection();

  // Get total product count
  const { count, error } = await getProductsWithRange(0, 0);

  // Get latest 5 products
  const recentResult = await getProductsWithRange(0, 4);

  const totalProducts = error ? "Unavailable" : count ?? 0;
  const recentProducts = recentResult.data ?? [];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Dashboard Overview
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here is your store overview.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Products
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {totalProducts}
              </h2>
            </div>

            <div className="rounded-lg bg-blue-100 p-3">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
          </div>

          <Link
            href="/back-end/products"
            className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View All Products
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-gray-900">
          Quick Actions
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className={`${action.color} rounded-lg p-3 text-white`}>
                  <Icon size={24} />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {action.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={20}
                  className="text-gray-400 transition group-hover:text-blue-600"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Products */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Recent Products
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your latest added products
            </p>
          </div>

          <Link
            href="/back-end/products"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            View All
            <ArrowUpRight size={16} />
          </Link>
        </div>

        {recentResult.error ? (
          <div className="p-8 text-center text-sm text-red-500">
            Failed to load products.
          </div>
        ) : recentProducts.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No products found.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentProducts.map((product) => {
              const firstPrice = product.product_prices?.[0]?.price;

              return (
                <div
                  key={product.id}
                  className="flex flex-wrap items-center gap-4 p-5 transition hover:bg-gray-50"
                >
                  {/* Product Image */}
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Package className="text-gray-400" size={24} />
                      </div>
                    )}
                  </div>

                  {/* Product Information */}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-gray-900">
                      {product.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {firstPrice !== undefined
                        ? `৳${firstPrice}`
                        : "Price not available"}
                    </p>
                  </div>

                  {/* View Details */}
                  <Link
                    href={`/product/${product.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-blue-600 hover:text-blue-600"
                  >
                    View
                    <ExternalLink size={15} />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function Dashboard() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-gray-500">
          Loading Dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
