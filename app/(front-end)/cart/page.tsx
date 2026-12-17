"use client";

import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowLeft,
  ShoppingCart,
  PackageOpen,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/provider/cart-provider";

export default function CartPage() {
  const {
    carts,
    removeFormCart,
    incrementQuantity,
    decrementQuantity,
  } = useCartStore((state) => state);

  const subtotal = carts.reduce(
    (total, item) =>
      total + (item.discountPrice ?? item.mainPrice) * item.quantity,
    0
  );

  const totalQuantity = carts.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const money = (amount: number) =>
    `৳ ${amount.toLocaleString("en-BD")}`;

  return (
    <div className="min-h-screen bg-[#f7f8fc] py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-4">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-indigo-600"
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                Shopping Cart
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Review your items before checkout.
              </p>
            </div>

            <div className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600">
              {totalQuantity} Items
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

          {/* Cart Products */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">

              {/* Cart Header */}
              <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <ShoppingBag size={21} />
                  </div>

                  <div>
                    <h2 className="font-bold text-gray-900">
                      Your Cart
                    </h2>

                    <p className="text-xs text-gray-400">
                      Your selected products
                    </p>
                  </div>
                </div>

                <span className="text-sm font-medium text-gray-500">
                  {carts.length} Products
                </span>
              </div>

              {/* Products */}
              {carts.length > 0 ? (
                <div className="divide-y divide-gray-100">
                  {carts.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                    >

                      {/* Product Image */}
                      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="112px"
                          className="object-contain p-2"
                        />
                      </div>

                      {/* Product Information */}
                      <div className="flex-1">
                        <div className="flex justify-between gap-3">
                          <div>
                            <h3 className="font-bold text-gray-900">
                              <Link
                                href={`/product/${item.slug}`}
                                className="transition hover:text-indigo-600"
                              >
                                {item.title}
                              </Link>
                            </h3>

                            <p className="mt-2 text-sm text-gray-500">
                              Size:{" "}
                              <span className="font-semibold text-gray-800">
                                {item.size}
                              </span>
                            </p>
                          </div>

                          {/* Remove Button */}
                          <button
                            onClick={() => removeFormCart(item.id)}
                            aria-label="Remove product"
                            className="h-fit rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>

                        <div className="mt-4 flex items-center justify-between">

                          {/* Quantity */}
                          <div className="flex items-center rounded-lg border border-gray-200">
                            <button
                              onClick={() => decrementQuantity(item.id)}
                              disabled={item.quantity <= 1}
                              className="p-2 text-gray-500 transition hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Minus size={14} />
                            </button>

                            <span className="min-w-8 text-center text-sm font-semibold">
                              {item.quantity}
                            </span>

                            <button
                              onClick={() => incrementQuantity(item.id)}
                              className="p-2 text-gray-500 transition hover:text-indigo-600"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          {/* Price */}
                          <div className="text-right">
                            <p className="text-xs text-gray-400">
                              {money(item.discountPrice ?? item.mainPrice)} ×{" "}
                              {item.quantity}
                            </p>

                            <p className="text-lg font-bold text-gray-900">
                              {money(
                                (item.discountPrice ?? item.mainPrice) *
                                item.quantity
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* Empty Cart */
                <div className="py-12 text-center">
                  <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                    <PackageOpen size={35} />
                  </div>

                  <h3 className="text-lg font-bold text-gray-900">
                    Your Cart is Empty!
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    You haven&apos;t added any products yet.
                  </p>

                  <Link
                    href="/"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    <ShoppingCart size={17} />
                    Continue Shopping
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Right Side */}
          {carts.length > 0 && (
            <div className="space-y-5 lg:sticky lg:top-6">

              {/* Order Summary */}
              <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-gray-900">
                    Order Summary
                  </h2>

                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                    {totalQuantity} Items
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                      Subtotal
                    </span>

                    <span className="font-semibold text-gray-800">
                      {money(subtotal)}
                    </span>
                  </div>

                  <div className="border-t border-dashed border-gray-200 pt-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-gray-900">
                          Total Amount
                        </h3>

                        <p className="mt-1 text-[11px] text-gray-400">
                          Delivery charge will be added at checkout.
                        </p>
                      </div>

                      <span className="text-2xl font-extrabold text-indigo-600">
                        {money(subtotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Checkout Button */}
              <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 active:scale-[0.98]"
                >
                  Proceed to Checkout
                  <ArrowRight size={18} />
                </Link>

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                  <ShieldCheck size={16} className="text-green-500" />
                  Secure checkout & safe shopping
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}