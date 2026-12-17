"use client";

import { useState } from "react";
import { CreditCard, LoaderCircle, CheckCircle } from "lucide-react";
import { toast } from "react-toastify";

type Props = {
    orderId: number;
    paymentStatus: string;
};

export default function PaymentStatusUpdate({
    orderId,
    paymentStatus,
}: Props) {
    const [status, setStatus] = useState(paymentStatus);
    const [loading, setLoading] = useState(false);

    async function handleUpdate(value: string) {
        if (value === status) return;

        try {
            setLoading(true);

            const response = await fetch(
                `/api/orders/${orderId}/payment-status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        payment_status: value,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Payment update failed");
            }

            setStatus(value);

            toast.success("Payment status updated successfully!");

        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    }

    const statusStyle: Record<string, string> = {
        unpaid: "bg-yellow-100 text-yellow-700",
        paid: "bg-green-100 text-green-700",
        refunded: "bg-purple-100 text-purple-700",
    };

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">

            <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                    <CreditCard size={20} />
                </div>

                <div>
                    <h3 className="font-semibold text-gray-800">
                        Payment Status
                    </h3>

                    <p className="text-xs text-gray-500">
                        Manage order payment status
                    </p>
                </div>
            </div>

            <div>
                <span
                    className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle[status] ??
                        "bg-gray-100 text-gray-700"
                        }`}
                >
                    {status}
                </span>
            </div>

            <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                    Update Payment Status
                </label>

                <select
                    value={status}
                    disabled={loading}
                    onChange={(e) => handleUpdate(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:opacity-50"
                >
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="refunded">Refunded</option>
                </select>
            </div>

            {loading && (
                <div className="flex items-center gap-2 text-sm text-blue-600">
                    <LoaderCircle size={16} className="animate-spin" />
                    Updating payment status...
                </div>
            )}

            {!loading && status === "paid" && (
                <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle size={16} />
                    Payment completed
                </div>
            )}

        </div>
    );
}