"use client";

import { useState } from "react";
import { toast } from "react-toastify";

const statuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
];

type Props = {
    orderId: number;
    currentStatus: string;
};

export default function OrderStatusUpdate({
    orderId,
    currentStatus,
}: Props) {
    const [status, setStatus] = useState(currentStatus);
    const [loading, setLoading] = useState(false);

    const handleUpdate = async () => {
        if (status === currentStatus) {
            toast.info("No changes made");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`/api/orders/${orderId}/status`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    order_status: status,
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to update status");
            }

            toast.success("Order status updated successfully!");

            window.location.reload();
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-5">
            <div>
                <h3 className="font-semibold text-gray-900">
                    Update Order Status
                </h3>
                <p className="text-sm text-gray-500">
                    Change the current order status.
                </p>
            </div>

            <div className="ml-auto flex flex-wrap items-center gap-2">
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    disabled={loading}
                    className="rounded-lg border px-4 py-2 text-sm outline-none"
                >
                    {statuses.map((item) => (
                        <option key={item} value={item}>
                            {item.charAt(0).toUpperCase() + item.slice(1)}
                        </option>
                    ))}
                </select>

                <button
                    onClick={handleUpdate}
                    disabled={loading || status === currentStatus}
                    className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? "Updating..." : "Update Status"}
                </button>
            </div>
        </div>
    );
}