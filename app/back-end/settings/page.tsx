import { Suspense } from "react";
import { connection } from "next/server";
import { Settings } from "lucide-react";

import SettingsForm from "@/components/back-end/settings/settings-form";

function SettingsLoading() {
    return (
        <div className="space-y-6">
            <div className="h-10 w-48 animate-pulse rounded-lg bg-gray-200" />
            <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
            <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
        </div>
    );
}

async function SettingsContent() {
    await connection();

    return (
        <div className="space-y-6">

            <div>
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-blue-100 p-3">
                        <Settings className="h-6 w-6 text-blue-600" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Store Settings
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Manage your store information and configurations.
                        </p>
                    </div>
                </div>
            </div>

            <SettingsForm />

        </div>
    );
}

export default function SettingsPage() {
    return (
        <Suspense fallback={<SettingsLoading />}>
            <SettingsContent />
        </Suspense>
    );
}