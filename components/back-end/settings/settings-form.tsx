"use client";

import { useEffect, useState } from "react";
import {
    Save,
    Store,
    Truck,
    Globe,
    Mail,
    Phone,
    MapPin,
    Image as ImageIcon,
    Coins,
    CheckCircle2,
    AlertCircle,
    Settings2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type SettingsType = {
    store_name: string;
    store_email: string;
    store_phone: string;
    store_address: string;
    store_logo: string;
    currency: string;
    delivery_charge: number;
    website_title: string;
    website_description: string;
};

const initialSettings: SettingsType = {
    store_name: "Masum Shop",
    store_email: "",
    store_phone: "",
    store_address: "",
    store_logo: "",
    currency: "BDT",
    delivery_charge: 0,
    website_title: "",
    website_description: "",
};

export default function SettingsForm() {
    const [settings, setSettings] = useState<SettingsType>(initialSettings);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        async function getSettings() {
            try {
                const response = await fetch("/api/admin/settings");
                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Failed to load settings");
                }

                if (result.settings) {
                    setSettings({
                        ...initialSettings,
                        ...result.settings,
                    });
                }
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Something went wrong"
                );
            } finally {
                setLoading(false);
            }
        }

        getSettings();
    }, []);

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) {
        const { name, value } = e.target;

        setSettings((previous) => ({
            ...previous,
            [name]: name === "delivery_charge" ? Number(value) : value,
        }));
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        try {
            setSaving(true);
            setMessage("");
            setError("");

            const response = await fetch("/api/admin/settings", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(settings),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to save settings");
            }

            setMessage("Your store settings have been updated successfully!");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-[350px] items-center justify-center rounded-2xl border bg-white">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
                    <p className="text-sm font-medium text-gray-500">
                        Loading your settings...
                    </p>
                </div>
            </div>
        );
    }

    const sections = [
        {
            number: "01",
            title: "Store Information",
            description: "Manage your store identity and contact details.",
            icon: Store,
            color: "bg-blue-50 text-blue-600",
        },
        {
            number: "02",
            title: "Delivery Settings",
            description: "Configure shipping charges and currency.",
            icon: Truck,
            color: "bg-orange-50 text-orange-600",
        },
        {
            number: "03",
            title: "Website Settings",
            description: "Manage your website SEO information.",
            icon: Globe,
            color: "bg-green-50 text-green-600",
        },
    ];

    return (
        <form onSubmit={handleSubmit} className="space-y-6">

            {/* Store Information */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-100 bg-gradient-to-r from-blue-50/70 to-white px-6 py-5">
                    <div className="flex items-center gap-4">
                        <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                            <Store size={23} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                Store Information
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Manage your store identity and contact details.
                            </p>
                        </div>

                        <span className="ml-auto hidden rounded-lg bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700 sm:block">
                            01
                        </span>
                    </div>
                </div>

                <div className="grid gap-6 p-6 md:grid-cols-2">

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Store Name
                        </label>
                        <div className="relative">
                            <Store className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                name="store_name"
                                value={settings.store_name}
                                onChange={handleChange}
                                required
                                placeholder="Enter store name"
                                className="h-11 pl-10"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Store Email
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                type="email"
                                name="store_email"
                                value={settings.store_email}
                                onChange={handleChange}
                                placeholder="example@email.com"
                                className="h-11 pl-10"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Store Phone
                        </label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                name="store_phone"
                                value={settings.store_phone}
                                onChange={handleChange}
                                placeholder="+880 1XXXXXXXXX"
                                className="h-11 pl-10"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Store Logo URL
                        </label>
                        <div className="relative">
                            <ImageIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                name="store_logo"
                                value={settings.store_logo}
                                onChange={handleChange}
                                placeholder="https://example.com/logo.png"
                                className="h-11 pl-10"
                            />
                        </div>
                    </div>

                    {settings.store_logo && (
                        <div className="md:col-span-2">
                            <p className="mb-2 text-sm font-semibold text-gray-700">
                                Logo Preview
                            </p>
                            <div className="flex h-24 items-center rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4">
                                <img
                                    src={settings.store_logo}
                                    alt="Store logo preview"
                                    className="max-h-16 max-w-40 object-contain"
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Store Address
                        </label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Textarea
                                name="store_address"
                                value={settings.store_address}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Enter your complete store address..."
                                className="resize-none pl-10"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Delivery Settings */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-100 bg-gradient-to-r from-orange-50/70 to-white px-6 py-5">
                    <div className="flex items-center gap-4">
                        <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
                            <Truck size={23} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                Delivery Settings
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Configure shipping charges and currency.
                            </p>
                        </div>

                        <span className="ml-auto hidden rounded-lg bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700 sm:block">
                            02
                        </span>
                    </div>
                </div>

                <div className="grid gap-6 p-6 md:grid-cols-2">

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Delivery Charge
                        </label>
                        <div className="relative">
                            <Truck className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                type="number"
                                name="delivery_charge"
                                min="0"
                                value={settings.delivery_charge}
                                onChange={handleChange}
                                className="h-11 pl-10"
                                placeholder="0"
                            />
                        </div>
                        <p className="text-xs text-gray-400">
                            Default delivery charge for customer orders.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Currency
                        </label>
                        <div className="relative">
                            <Coins className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <select
                                name="currency"
                                value={settings.currency}
                                onChange={handleChange}
                                className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="BDT">BDT (৳) - Bangladeshi Taka</option>
                                <option value="USD">USD ($) - US Dollar</option>
                                <option value="INR">INR (₹) - Indian Rupee</option>
                            </select>
                        </div>
                    </div>
                </div>
            </section>

            {/* Website Settings */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-100 bg-gradient-to-r from-green-50/70 to-white px-6 py-5">
                    <div className="flex items-center gap-4">
                        <div className="rounded-xl bg-green-100 p-3 text-green-600">
                            <Globe size={23} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                Website Settings
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Improve your website title and SEO description.
                            </p>
                        </div>

                        <span className="ml-auto hidden rounded-lg bg-green-100 px-3 py-1 text-xs font-bold text-green-700 sm:block">
                            03
                        </span>
                    </div>
                </div>

                <div className="space-y-6 p-6">

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Website Title
                        </label>
                        <Input
                            name="website_title"
                            value={settings.website_title}
                            onChange={handleChange}
                            placeholder="Masum Shop - Online Shopping"
                            className="h-11"
                        />
                        <p className="text-xs text-gray-400">
                            This title can appear in browser tabs and search results.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-700">
                            Website Description
                        </label>
                        <Textarea
                            name="website_description"
                            value={settings.website_description}
                            onChange={handleChange}
                            rows={4}
                            placeholder="Write a short description about your store..."
                            className="resize-none"
                        />
                    </div>
                </div>
            </section>

            {/* Status Messages */}
            {message && (
                <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
                    <CheckCircle2 size={20} />
                    {message}
                </div>
            )}

            {error && (
                <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                    <AlertCircle size={20} />
                    {error}
                </div>
            )}

            {/* Save Settings */}
            <div className="sticky bottom-4 z-10 flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-white/95 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center">
                <div>
                    <p className="font-semibold text-gray-900">
                        Ready to update?
                    </p>
                    <p className="text-xs text-gray-500">
                        Save your changes to update store settings.
                    </p>
                </div>

                <Button
                    type="submit"
                    disabled={saving}
                    className="h-11 min-w-40 gap-2 bg-blue-600 px-6 text-white hover:bg-blue-700"
                >
                    <Save size={17} />
                    {saving ? "Saving Changes..." : "Save Changes"}
                </Button>
            </div>
        </form>
    );
}