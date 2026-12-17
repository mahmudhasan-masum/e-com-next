"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/provider/cart-provider";
import {
    ArrowLeft,
    MapPin,
    ShoppingBag,
    User,
    Phone,
    Mail,
    Loader2,
    CreditCard,
} from "lucide-react";

const districts = [
    "Dhaka",
    "Chattogram",
    "Rajshahi",
    "Khulna",
    "Barishal",
    "Sylhet",
    "Rangpur",
    "Mymensingh",
    "Cumilla",
    "Gazipur",
    "Narayanganj",
    "Bogura",
    "Jashore",
    "Cox's Bazar",
    "Feni",
    "Noakhali",
    "Pabna",
    "Kushtia",
    "Tangail",
    "Faridpur",
];

const paymentMethods = [
    {
        value: "cod",
        label: "Cash on Delivery",
        description: "Pay when your product arrives.",
    },
    {
        value: "bkash",
        label: "bKash",
        description: "Pay using your bKash account.",
    },
    {
        value: "nagad",
        label: "Nagad",
        description: "Pay using your Nagad account.",
    },
];

export default function CheckoutPage() {
    const router = useRouter();

    const carts = useCartStore((state) => state.carts);
    const removeFormCart = useCartStore(
        (state) => state.removeFormCart
    );

    const [formData, setFormData] = useState({
        customer_name: "",
        customer_phone: "",
        customer_email: "",
        district: "",
        shipping_address: "",
        notes: "",
    });

    const [paymentMethod, setPaymentMethod] = useState("cod");
    const [loading, setLoading] = useState(false);

    // Dynamic Delivery Charge
    const [deliveryChargeSetting, setDeliveryChargeSetting] =
        useState<number | null>(null);

    useEffect(() => {
        const fetchStoreSettings = async () => {
            try {
                const response = await fetch("/api/store-settings");
                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error("Failed to load delivery charge.");
                }

                setDeliveryChargeSetting(
                    Number(result.settings?.delivery_charge ?? 0)
                );
            } catch (error) {
                console.error("STORE SETTINGS ERROR:", error);
                setDeliveryChargeSetting(0);
            }
        };

        fetchStoreSettings();
    }, []);

    const subtotal = useMemo(() => {
        return carts.reduce((total, item) => {
            return total + Number(item.discountPrice) * item.quantity;
        }, 0);
    }, [carts]);

    const deliveryCharge = useMemo(() => {
        if (!formData.district || deliveryChargeSetting === null) {
            return 0;
        }

        return deliveryChargeSetting;
    }, [formData.district, deliveryChargeSetting]);

    const total = subtotal + deliveryCharge;

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handlePlaceOrder = async (e: React.FormEvent) => {
        e.preventDefault();

        if (loading) return;

        if (carts.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        if (!formData.customer_name.trim()) {
            alert("Please enter your name.");
            return;
        }

        if (!/^01[3-9]\d{8}$/.test(formData.customer_phone)) {
            alert("Please enter a valid Bangladesh phone number.");
            return;
        }

        if (!formData.district) {
            alert("Please select your district.");
            return;
        }

        if (!formData.shipping_address.trim()) {
            alert("Please enter your full address.");
            return;
        }

        if (deliveryChargeSetting === null) {
            alert("Please wait. Delivery charge is loading.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch("/api/orders", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...formData,
                    payment_method: paymentMethod,
                    carts: carts.map((item) => ({
                        product_id: item.product_id,
                        price_and_size_id: item.price_and_size_id,
                        quantity: item.quantity,
                    })),
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to place order."
                );
            }

            carts.forEach((item) => {
                removeFormCart(item.id);
            });

            router.push(
                `/order-success/${encodeURIComponent(result.order_number)}`
            );
        } catch (error) {
            console.error("PLACE ORDER ERROR:", error);

            alert(
                error instanceof Error
                    ? error.message
                    : "Something went wrong!"
            );
        } finally {
            setLoading(false);
        }
    };

    if (carts.length === 0) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
                <ShoppingBag
                    size={60}
                    className="text-gray-300 mb-5"
                />

                <h2 className="text-2xl font-bold text-gray-800">
                    Your Cart is Empty
                </h2>

                <p className="text-gray-500 mt-2">
                    Please add products before checkout.
                </p>

                <Link
                    href="/"
                    className="mt-6 bg-black text-white px-6 py-3 rounded-lg"
                >
                    Continue Shopping
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen py-10">
            <div className="max-w-7xl mx-auto px-4">
                <div className="mb-8">
                    <Link
                        href="/cart"
                        className="inline-flex items-center gap-2 text-gray-500 hover:text-black mb-4"
                    >
                        <ArrowLeft size={18} />
                        Back to Cart
                    </Link>

                    <h1 className="text-3xl font-bold text-gray-900">
                        Checkout
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Complete your information to place your order.
                    </p>
                </div>

                <form onSubmit={handlePlaceOrder}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">
                            {/* Customer Information */}
                            <div className="bg-white rounded-xl border p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <User className="text-gray-700" />

                                    <h2 className="text-xl font-semibold">
                                        Customer Information
                                    </h2>
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Full Name *
                                        </label>

                                        <input
                                            type="text"
                                            name="customer_name"
                                            value={formData.customer_name}
                                            onChange={handleChange}
                                            placeholder="Enter your full name"
                                            className="w-full border rounded-lg px-4 py-3 outline-none focus:border-black"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-medium mb-2">
                                            <Phone size={16} />
                                            Phone Number *
                                        </label>

                                        <input
                                            type="tel"
                                            name="customer_phone"
                                            value={formData.customer_phone}
                                            onChange={handleChange}
                                            placeholder="01XXXXXXXXX"
                                            maxLength={11}
                                            className="w-full border rounded-lg px-4 py-3 outline-none focus:border-black"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="flex items-center gap-2 text-sm font-medium mb-2">
                                            <Mail size={16} />
                                            Email Address (Optional)
                                        </label>

                                        <input
                                            type="email"
                                            name="customer_email"
                                            value={formData.customer_email}
                                            onChange={handleChange}
                                            placeholder="example@gmail.com"
                                            className="w-full border rounded-lg px-4 py-3 outline-none focus:border-black"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Delivery Address */}
                            <div className="bg-white rounded-xl border p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <MapPin className="text-gray-700" />

                                    <h2 className="text-xl font-semibold">
                                        Delivery Address
                                    </h2>
                                </div>

                                <div className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            District *
                                        </label>

                                        <select
                                            name="district"
                                            value={formData.district}
                                            onChange={handleChange}
                                            className="w-full border rounded-lg px-4 py-3 outline-none focus:border-black bg-white"
                                            required
                                        >
                                            <option value="">
                                                Select your district
                                            </option>

                                            {districts.map((district) => (
                                                <option
                                                    key={district}
                                                    value={district}
                                                >
                                                    {district}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Full Address *
                                        </label>

                                        <textarea
                                            name="shipping_address"
                                            value={formData.shipping_address}
                                            onChange={handleChange}
                                            placeholder="House, Road, Area, City..."
                                            rows={4}
                                            className="w-full border rounded-lg px-4 py-3 outline-none focus:border-black resize-none"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            Order Notes (Optional)
                                        </label>

                                        <textarea
                                            name="notes"
                                            value={formData.notes}
                                            onChange={handleChange}
                                            placeholder="Any special instructions..."
                                            rows={3}
                                            className="w-full border rounded-lg px-4 py-3 outline-none focus:border-black resize-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Payment Method */}
                            <div className="bg-white rounded-xl border p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <CreditCard className="text-gray-700" />

                                    <h2 className="text-xl font-semibold">
                                        Payment Method
                                    </h2>
                                </div>

                                <div className="space-y-3">
                                    {paymentMethods.map((method) => (
                                        <label
                                            key={method.value}
                                            className={`flex items-center gap-3 border rounded-lg p-4 cursor-pointer transition ${paymentMethod === method.value
                                                    ? "border-black bg-gray-50"
                                                    : "border-gray-200 hover:border-gray-400"
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                value={method.value}
                                                checked={
                                                    paymentMethod === method.value
                                                }
                                                onChange={(e) =>
                                                    setPaymentMethod(e.target.value)
                                                }
                                                className="accent-black"
                                            />

                                            <div className="flex-1">
                                                <p className="font-semibold">
                                                    {method.label}
                                                </p>

                                                <p className="text-sm text-gray-500">
                                                    {method.description}
                                                </p>
                                            </div>

                                            {method.value === "bkash" && (
                                                <span className="font-bold text-pink-600">
                                                    bKash
                                                </span>
                                            )}

                                            {method.value === "nagad" && (
                                                <span className="font-bold text-orange-600">
                                                    Nagad
                                                </span>
                                            )}
                                        </label>
                                    ))}
                                </div>

                                {paymentMethod !== "cod" && (
                                    <div className="mt-4 rounded-lg bg-yellow-50 border border-yellow-200 p-4">
                                        <p className="text-sm text-yellow-800">
                                            Online payment integration is not
                                            active yet. Selecting this method
                                            currently records your preferred
                                            payment method only.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div>
                            <div className="bg-white rounded-xl border p-6 sticky top-24">
                                <h2 className="text-xl font-semibold mb-6">
                                    Order Summary
                                </h2>

                                <div className="space-y-4 mb-6">
                                    {carts.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex gap-3"
                                        >
                                            <div className="relative w-16 h-16 shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                                                <Image
                                                    src={item.image}
                                                    alt={item.title}
                                                    fill
                                                    sizes="64px"
                                                    className="object-cover"
                                                />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-medium text-sm line-clamp-1">
                                                    {item.title}
                                                </h3>

                                                <p className="text-xs text-gray-500 mt-1">
                                                    Size: {item.size} ×{" "}
                                                    {item.quantity}
                                                </p>

                                                <p className="font-semibold text-sm mt-1">
                                                    ৳
                                                    {(
                                                        Number(item.discountPrice) *
                                                        item.quantity
                                                    ).toLocaleString("en-BD")}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <hr />

                                <div className="space-y-3 py-5">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>

                                        <span>
                                            ৳{subtotal.toLocaleString("en-BD")}
                                        </span>
                                    </div>

                                    <div className="flex justify-between text-gray-600">
                                        <span>Delivery Charge</span>

                                        <span>
                                            {!formData.district
                                                ? "Select District"
                                                : deliveryChargeSetting === null
                                                    ? "Loading..."
                                                    : `৳${deliveryCharge.toLocaleString("en-BD")}`}
                                        </span>
                                    </div>

                                    <div className="flex justify-between text-lg font-bold border-t pt-4">
                                        <span>Total</span>

                                        <span>
                                            ৳{total.toLocaleString("en-BD")}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-4 mb-5 text-sm space-y-2">
                                    <p className="font-semibold">
                                        Delivery Information
                                    </p>

                                    <div className="flex justify-between">
                                        <span className="text-gray-500">
                                            Delivery Charge
                                        </span>

                                        <span>
                                            {deliveryChargeSetting === null
                                                ? "Loading..."
                                                : `৳${deliveryChargeSetting.toLocaleString("en-BD")}`}
                                        </span>
                                    </div>

                                    <p className="text-xs text-gray-500">
                                        Delivery charge is set by the store.
                                    </p>
                                </div>

                                <button
                                    type="submit"
                                    disabled={
                                        loading ||
                                        !formData.district ||
                                        deliveryChargeSetting === null
                                    }
                                    className="w-full bg-black text-white py-4 rounded-lg font-semibold hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <Loader2
                                                size={18}
                                                className="animate-spin"
                                            />
                                            Processing...
                                        </span>
                                    ) : (
                                        "Place Order"
                                    )}
                                </button>

                                <p className="text-xs text-gray-400 text-center mt-4">
                                    Your information will be used to process
                                    your order.
                                </p>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}