import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";

import OrderStatusUpdate from "@/components/back-end/orders/order-status-update";
import PaymentStatusUpdate from "@/components/back-end/orders/payment-status-update";

import {
    ArrowLeft,
    Package,
    User,
    MapPin,
    CreditCard,
    Phone,
} from "lucide-react";

import { supabaseAdmin } from "@/utils/supabase/admin";
import type { OrderType, OrderItemType } from "@/type/order";

type PageProps = {
    params: Promise<{ id: string }>;
};

const paymentMethodInfo: Record<
    string,
    { label: string; style: string }
> = {
    cod: {
        label: "Cash on Delivery",
        style: "bg-green-100 text-green-700",
    },
    bkash: {
        label: "bKash",
        style: "bg-pink-100 text-pink-700",
    },
    nagad: {
        label: "Nagad",
        style: "bg-orange-100 text-orange-700",
    },
};

async function OrderDetailsContent({ params }: PageProps) {
    const { id } = await params;

    await connection();

    const orderId = Number(id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
        notFound();
    }

    const { data: orderData, error: orderError } = await supabaseAdmin
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .maybeSingle();

    if (orderError) {
        return (
            <div className="rounded-xl bg-red-50 p-6 text-red-600">
                Failed to load order: {orderError.message}
            </div>
        );
    }

    if (!orderData) {
        notFound();
    }

    const order = orderData as OrderType;

    const { data: itemsData, error: itemsError } = await supabaseAdmin
        .from("order_items")
        .select("*")
        .eq("order_id", orderId);

    const orderItems = (itemsData ?? []) as OrderItemType[];

    const formatMoney = (amount: number) =>
        `৳${Number(amount).toLocaleString("en-BD")}`;

    const paymentInfo = paymentMethodInfo[order.payment_method] ?? {
        label: order.payment_method,
        style: "bg-gray-100 text-gray-700",
    };

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <Link
                        href="/back-end/orders"
                        className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
                    >
                        <ArrowLeft size={16} />
                        Back to Orders
                    </Link>

                    <h1 className="text-2xl font-bold text-gray-900">
                        Order Details
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Order #{order.order_number}
                    </p>
                </div>

                <div className="rounded-full bg-yellow-100 px-4 py-2 text-sm font-semibold capitalize text-yellow-700">
                    {order.order_status}
                </div>
            </div>

            {/* Update Order Status */}
            <OrderStatusUpdate
                orderId={order.id}
                currentStatus={order.order_status}
            />

            {/* Customer Information */}
            <div className="grid gap-6 lg:grid-cols-2">

                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-lg bg-blue-100 p-3">
                            <User className="text-blue-600" size={22} />
                        </div>

                        <h2 className="text-lg font-bold text-gray-900">
                            Customer Information
                        </h2>
                    </div>

                    <div className="space-y-4 text-sm">
                        <div>
                            <p className="text-gray-500">Customer Name</p>
                            <p className="mt-1 font-semibold text-gray-900">
                                {order.customer_name}
                            </p>
                        </div>

                        <div>
                            <p className="text-gray-500">Phone Number</p>
                            <p className="mt-1 flex items-center gap-2 font-semibold text-gray-900">
                                <Phone size={15} />
                                {order.customer_phone}
                            </p>
                        </div>

                        <div>
                            <p className="text-gray-500">Email</p>
                            <p className="mt-1 font-semibold text-gray-900">
                                {order.customer_email || "Not provided"}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Shipping Address */}
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex items-center gap-3">
                        <div className="rounded-lg bg-green-100 p-3">
                            <MapPin className="text-green-600" size={22} />
                        </div>

                        <h2 className="text-lg font-bold text-gray-900">
                            Shipping Address
                        </h2>
                    </div>

                    <p className="text-sm leading-7 text-gray-700">
                        {order.shipping_address}
                    </p>

                    {order.notes && (
                        <div className="mt-5 border-t border-gray-100 pt-4">
                            <p className="text-sm text-gray-500">
                                Customer Notes
                            </p>

                            <p className="mt-1 text-sm text-gray-800">
                                {order.notes}
                            </p>
                        </div>
                    )}
                </section>
            </div>

            {/* Order Products */}
            <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="flex items-center gap-3 border-b border-gray-200 p-5">
                    <Package className="text-blue-600" size={22} />

                    <h2 className="text-lg font-bold text-gray-900">
                        Order Products
                    </h2>
                </div>

                {itemsError ? (
                    <div className="p-6 text-sm text-red-500">
                        Failed to load order items: {itemsError.message}
                    </div>
                ) : orderItems.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        No products found in this order.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-4">Product</th>
                                    <th className="p-4">Size</th>
                                    <th className="p-4">Price</th>
                                    <th className="p-4">Quantity</th>
                                    <th className="p-4">Total</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {orderItems.map((item) => (
                                    <tr key={item.id}>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                {item.product_image ? (
                                                    <img
                                                        src={item.product_image}
                                                        alt={item.product_name}
                                                        className="h-14 w-14 rounded-lg border object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100">
                                                        <Package
                                                            size={22}
                                                            className="text-gray-400"
                                                        />
                                                    </div>
                                                )}

                                                <span className="font-medium text-gray-900">
                                                    {item.product_name}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="p-4">
                                            {item.size || "N/A"}
                                        </td>

                                        <td className="p-4">
                                            {formatMoney(item.unit_price)}
                                        </td>

                                        <td className="p-4">
                                            {item.quantity}
                                        </td>

                                        <td className="p-4 font-semibold">
                                            {formatMoney(item.total_price)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Payment Information */}
            <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <div className="mb-5 flex items-center gap-3">
                    <CreditCard className="text-purple-600" size={22} />

                    <h2 className="text-lg font-bold text-gray-900">
                        Payment Information
                    </h2>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">

                    {/* Payment Method */}
                    <div>
                        <p className="mb-2 text-sm text-gray-500">
                            Payment Method
                        </p>

                        <span
                            className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${paymentInfo.style}`}
                        >
                            {paymentInfo.label}
                        </span>
                    </div>

                    {/* Order Date */}
                    <div>
                        <p className="text-sm text-gray-500">
                            Order Date
                        </p>

                        <p className="mt-2 font-semibold text-gray-900">
                            {order.created_at
                                ? new Date(order.created_at).toLocaleString("en-BD")
                                : "N/A"}
                        </p>
                    </div>

                </div>
            </section>

            {/* Payment Status Update */}
            <PaymentStatusUpdate
                orderId={order.id}
                paymentStatus={order.payment_status}
            />

            {/* Order Summary */}
            <section className="ml-auto max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

                <h2 className="mb-5 text-lg font-bold text-gray-900">
                    Order Summary
                </h2>

                <div className="space-y-3 text-sm">

                    <div className="flex justify-between">
                        <span className="text-gray-500">Subtotal</span>

                        <span className="font-medium">
                            {formatMoney(order.subtotal)}
                        </span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-gray-500">
                            Delivery Charge
                        </span>

                        <span className="font-medium">
                            {formatMoney(order.delivery_charge)}
                        </span>
                    </div>

                    <div className="flex justify-between border-t border-gray-200 pt-4 text-base">
                        <span className="font-bold text-gray-900">
                            Total
                        </span>

                        <span className="font-bold text-blue-600">
                            {formatMoney(order.total)}
                        </span>
                    </div>

                </div>
            </section>

        </div>
    );
}

export default function OrderDetailsPage({ params }: PageProps) {
    return (
        <Suspense
            fallback={
                <div className="p-10 text-center text-gray-500">
                    Loading Order Details...
                </div>
            }
        >
            <OrderDetailsContent params={params} />
        </Suspense>
    );
}