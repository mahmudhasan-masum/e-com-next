"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

import {
    Search,
    Package,
    Clock,
    CheckCircle,
    LoaderCircle,
    Truck,
    CircleCheck,
    XCircle,
    HelpCircle,
    Eye,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import type { OrderType } from "@/type/order";

type Props = {
    orders: OrderType[];
};

const ITEMS_PER_PAGE = 10;

const filters = [
    { label: "All Orders", value: "all", icon: Package },
    { label: "Pending", value: "pending", icon: Clock },
    { label: "Confirmed", value: "confirmed", icon: CheckCircle },
    { label: "Processing", value: "processing", icon: LoaderCircle },
    { label: "Shipped", value: "shipped", icon: Truck },
    { label: "Delivered", value: "delivered", icon: CircleCheck },
    { label: "Cancelled", value: "cancelled", icon: XCircle },
];

export default function OrderFilter({ orders }: Props) {
    const [activeFilter, setActiveFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState<number>(1);
    // Search + Status Filter
    const filteredOrders = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        return orders.filter((order) => {
            const matchesStatus =
                activeFilter === "all" ||
                order.order_status?.toLowerCase() === activeFilter;

            const matchesSearch =
                !query ||
                String(order.id).includes(query) ||
                String(order.order_number ?? "").toLowerCase().includes(query) ||
                String(order.customer_name ?? "").toLowerCase().includes(query) ||
                String(order.customer_phone ?? "").toLowerCase().includes(query);

            return matchesStatus && matchesSearch;
        });
    }, [orders, activeFilter, searchTerm]);

    // Total Pages
    const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);

    // Current Page Data
    const currentOrders = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

        return filteredOrders.slice(
            startIndex,
            startIndex + ITEMS_PER_PAGE
        );
    }, [filteredOrders, currentPage]);

    // Page Numbers
    const pageNumbers = Array.from(
        { length: totalPages },
        (_, index) => index + 1
    );

    function getCount(status: string) {
        if (status === "all") return orders.length;

        return orders.filter(
            (order) => order.order_status?.toLowerCase() === status
        ).length;
    }

    return (
        <div className="space-y-6">

            {/* Search */}
            <div className="relative">
                <Search
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                    }}
                    placeholder="Search by order ID, customer name or phone..."
                    className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
            </div>

            {/* Status Filters */}
            <div className="flex flex-wrap gap-2">
                {filters.map((filter) => {
                    const Icon = filter.icon;
                    const isActive = activeFilter === filter.value;

                    return (
                        <button
                            key={filter.value}
                            onClick={() => {
                                setActiveFilter(filter.value);
                                setCurrentPage(1);
                            }}
                            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${isActive
                                    ? "bg-blue-600 text-white shadow-sm"
                                    : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                }`}
                        >
                            <Icon size={16} />

                            {filter.label}

                            <span
                                className={`rounded-md px-1.5 py-0.5 text-xs ${isActive
                                        ? "bg-white/20 text-white"
                                        : "bg-gray-100 text-gray-600"
                                    }`}
                            >
                                {getCount(filter.value)}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Orders Table */}
            <div className="overflow-x-auto rounded-xl border border-gray-200">
                <table className="w-full min-w-[850px] text-left text-sm">

                    <thead className="bg-gray-50 text-gray-600">
                        <tr>
                            <th className="px-5 py-4 font-semibold">Order ID</th>
                            <th className="px-5 py-4 font-semibold">Customer</th>
                            <th className="px-5 py-4 font-semibold">Phone</th>
                            <th className="px-5 py-4 font-semibold">Total</th>
                            <th className="px-5 py-4 font-semibold">Payment</th>
                            <th className="px-5 py-4 font-semibold">Status</th>
                            <th className="px-5 py-4 text-right font-semibold">Action</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">

                        {currentOrders.length > 0 ? (
                            currentOrders.map((order) => (
                                <tr
                                    key={order.id}
                                    className="transition hover:bg-gray-50"
                                >
                                    <td className="px-5 py-4 font-semibold text-gray-800">
                                        #{order.order_number}
                                    </td>

                                    <td className="px-5 py-4 text-gray-700">
                                        {order.customer_name}
                                    </td>

                                    <td className="px-5 py-4 text-gray-600">
                                        {order.customer_phone}
                                    </td>

                                    <td className="px-5 py-4 font-semibold text-gray-800">
                                        ৳{Number(order.total).toLocaleString("en-BD")}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium capitalize text-gray-600">
                                            {order.payment_method}
                                        </span>
                                    </td>

                                    <td className="px-5 py-4">
                                        <StatusBadge status={order.order_status} />
                                    </td>

                                    <td className="px-5 py-4 text-right">
                                        <Link
                                            href={`/back-end/orders/${order.id}`}
                                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                        >
                                            <Eye size={15} />
                                            Details
                                        </Link>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={7} className="px-5 py-12 text-center">
                                    <Package
                                        size={35}
                                        className="mx-auto mb-3 text-gray-300"
                                    />

                                    <p className="font-medium text-gray-600">
                                        No orders found
                                    </p>

                                    <p className="mt-1 text-xs text-gray-400">
                                        Try another search or status filter.
                                    </p>
                                </td>
                            </tr>
                        )}

                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 0 && (
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">

                    <p className="text-sm text-gray-500">
                        Showing{" "}
                        <span className="font-semibold text-gray-800">
                            {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                        </span>
                        {" - "}
                        <span className="font-semibold text-gray-800">
                            {Math.min(
                                currentPage * ITEMS_PER_PAGE,
                                filteredOrders.length
                            )}
                        </span>
                        {" of "}
                        <span className="font-semibold text-gray-800">
                            {filteredOrders.length}
                        </span>{" "}
                        orders
                    </p>

                    <div className="flex items-center gap-1">

                        {/* Previous */}
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={18} />
                        </button>

                        {/* Page Numbers */}
                        {pageNumbers.map((page) => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`h-9 min-w-9 rounded-lg px-3 text-sm font-medium transition ${currentPage === page
                                        ? "bg-blue-600 text-white"
                                        : "border border-gray-200 text-gray-600 hover:bg-gray-100"
                                    }`}
                            >
                                {page}
                            </button>
                        ))}

                        {/* Next */}
                        <button
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronRight size={18} />
                        </button>

                    </div>
                </div>
            )}

            {/* Clear Filters */}
            {(searchTerm || activeFilter !== "all") && (
                <button
                    onClick={() => {
                        setSearchTerm("");
                        setActiveFilter("all");
                        setCurrentPage(1);
                    }}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                    Clear filters
                </button>
            )}

        </div>
    );
}

// Status Badge
function StatusBadge({ status }: { status: string }) {
    const statusInfo: Record<
        string,
        { label: string; color: string; icon: typeof Clock }
    > = {
        pending: {
            label: "Pending",
            color: "bg-yellow-100 text-yellow-700",
            icon: Clock,
        },
        confirmed: {
            label: "Confirmed",
            color: "bg-blue-100 text-blue-700",
            icon: CheckCircle,
        },
        processing: {
            label: "Processing",
            color: "bg-purple-100 text-purple-700",
            icon: LoaderCircle,
        },
        shipped: {
            label: "Shipped",
            color: "bg-indigo-100 text-indigo-700",
            icon: Truck,
        },
        delivered: {
            label: "Delivered",
            color: "bg-green-100 text-green-700",
            icon: CircleCheck,
        },
        cancelled: {
            label: "Cancelled",
            color: "bg-red-100 text-red-700",
            icon: XCircle,
        },
    };

    const info = statusInfo[status?.toLowerCase()] ?? {
        label: status,
        color: "bg-gray-100 text-gray-700",
        icon: HelpCircle,
    };

    const Icon = info.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${info.color}`}
        >
            <Icon size={14} />
            {info.label}
        </span>
    );
}