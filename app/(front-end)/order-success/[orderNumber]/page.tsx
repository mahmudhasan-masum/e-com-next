import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { CheckCircle2, ShoppingBag } from "lucide-react";

type Props = {
    params: Promise<{
        orderNumber: string;
    }>;
};

export default function OrderSuccessPage({ params }: Props) {
    return (
        <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
            <OrderSuccessContent params={params} />
        </Suspense>
    );
}

async function OrderSuccessContent({ params }: Props) {
    await connection();

    const { orderNumber } = await params;

    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4">
            <div className="w-full max-w-lg rounded-2xl border bg-white p-8 text-center shadow-sm">

                <CheckCircle2
                    size={75}
                    className="mx-auto mb-5 text-green-500"
                />

                <h1 className="text-3xl font-bold text-gray-900">
                    Order Successful!
                </h1>

                <p className="mt-3 text-gray-600">
                    Thank you for your order. We have received your order successfully.
                </p>

                <div className="mt-6 rounded-lg bg-gray-100 p-4">
                    <p className="text-sm text-gray-500">Your Order Number</p>

                    <h2 className="mt-2 text-xl font-bold text-gray-900">
                        {orderNumber}
                    </h2>
                </div>

                <p className="mt-5 text-sm text-gray-600">
                    Payment Method: Cash on Delivery
                </p>

                <Link
                    href="/"
                    className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-black px-6 py-3 text-white hover:bg-gray-800"
                >
                    <ShoppingBag size={18} />
                    Continue Shopping
                </Link>

            </div>
        </div>
    );
}