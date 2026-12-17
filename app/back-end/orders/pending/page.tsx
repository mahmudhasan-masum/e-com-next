import { Suspense } from "react";
import { connection } from "next/server";
import { Clock, Package } from "lucide-react";

import { supabaseAdmin } from "@/utils/supabase/admin";
import type { OrderType } from "@/type/order";

import OrderFilter from "@/components/back-end/orders/order-filter";

// Loading UI
function PendingOrdersLoading() {
    return (
        <div className="space-y-6">
            <div className="h-10 w-48 animate-pulse rounded-lg bg-gray-200" />
            <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
            <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
        </div>
    );
}

// Pending Orders Content
async function PendingOrdersContent() {
    await connection();

    const { data, error } = await supabaseAdmin
        .from("orders")
        .select("*")
        .eq("order_status", "pending")
        .order("created_at", { ascending: false });

    const orders = (data ?? []) as OrderType[];

    return (
        <div className="space-y-6">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    Pending Orders
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Manage all orders waiting for confirmation.
                </p>
            </div>

            {/* Total Pending Orders */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-orange-100 p-3">
                        <Clock className="h-6 w-6 text-orange-600" />
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">
                            Total Pending Orders
                        </p>

                        <h2 className="text-2xl font-bold text-gray-900">
                            {error ? "Unavailable" : orders.length}
                        </h2>
                    </div>
                </div>
            </div>

            {/* Pending Order List */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

                <div className="flex items-center gap-2 border-b border-gray-200 p-5">
                    <Package className="h-5 w-5 text-orange-500" />

                    <h2 className="font-bold text-gray-900">
                        Pending Order List
                    </h2>
                </div>

                {error ? (
                    <div className="p-8 text-center text-red-500">
                        Failed to load pending orders: {error.message}
                    </div>
                ) : (
                    <div className="p-5">
                        <OrderFilter orders={orders} />
                    </div>
                )}
            </div>
        </div>
    );
}

// Main Page
export default function PendingOrdersPage() {
    return (
        <Suspense fallback={<PendingOrdersLoading />}>
            <PendingOrdersContent />
        </Suspense>
    );
}