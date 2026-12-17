import { headers } from "next/headers";
import { redirect } from "next/navigation";
import EditProfile from "@/components/back-end/profile/edit-profile";

import { auth } from "@/lib/auth";

import {
    User,
    Mail,
    ShieldCheck,
    CalendarDays,
} from "lucide-react";
export const instant = false;
export default async function ProfilePage() {


    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        redirect("/login");
    }

    const user = session.user;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold">My Profile</h1>
                <p className="text-sm text-muted-foreground">
                    Manage your admin account information.
                </p>
            </div>

            <div className="rounded-xl border bg-white p-6 shadow-sm">
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                    {user.image ? (
                        <img
                            src={user.image}
                            alt={user.name || "Admin"}
                            className="h-20 w-20 rounded-full border object-cover"
                        />
                    ) : (
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                            <User size={36} />
                        </div>
                    )}

                    <div>
                        <h2 className="text-xl font-semibold">
                            {user.name || "Admin"}
                        </h2>

                        <p className="text-sm text-gray-500">
                            {user.email}
                        </p>

                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                            <ShieldCheck size={14} />
                            {user.role || "User"}
                        </span>
                    </div>
                </div>
            </div>

            <div className="rounded-xl border bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-lg font-semibold">
                    Account Information
                </h2>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="flex items-center gap-3">
                        <User className="text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-500">Full Name</p>
                            <p className="font-medium">
                                {user.name || "Not available"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Mail className="text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-500">Email Address</p>
                            <p className="font-medium">{user.email}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <ShieldCheck className="text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-500">Account Role</p>
                            <p className="font-medium">
                                {user.role || "User"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <CalendarDays className="text-gray-400" />
                        <div>
                            <p className="text-xs text-gray-500">Joined Date</p>
                            <p className="font-medium">
                                {new Date(user.createdAt).toLocaleDateString("en-BD")}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <EditProfile
                name={user.name || ""}
                image={user.image || null}
            />
        </div>
    );
}