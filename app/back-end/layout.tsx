import { sidebarLinks } from "@/datades/desboard-saidbar-link";
import { auth } from "@/lib/auth";
import LogoutButton from "@/components/back-end/logout-button";

import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ReactNode } from "react";

import {
    LayoutDashboard,
    ShoppingBag,
    ShoppingCart,
    Users,
    Mail,
    Settings,
    User,
    Plus,
    List,
    Clock,
} from "lucide-react";

export const instant = false;

const icons: Record<string, ReactNode> = {
    Dashboard: <LayoutDashboard size={19} />,
    Products: <ShoppingBag size={19} />,
    Orders: <ShoppingCart size={19} />,
    Users: <Users size={19} />,
    Email: <Mail size={19} />,
};

export default async function DashboardLayout({
    children,
}: {
    children: ReactNode;
}) {

    // Get current request headers
    const requestHeaders = await headers();

    // Get Better Auth session
    const session = await auth.api.getSession({
        headers: requestHeaders,
    });

    // Debug information
    console.log("[BACK-END AUTH]", {
        hasSession: !!session,
        role: session?.user?.role,
    });

    // Check login
    if (!session) {
        redirect("/login");
    }

    // Check admin permission
    if (session.user.role !== "admin") {
        redirect("/");
    }

    return (
        <div className="min-h-screen bg-slate-100 md:grid md:grid-cols-[260px_1fr]">

            {/* Sidebar */}
            <aside className="min-h-screen bg-slate-950 px-4 py-6 text-white">

                {/* Logo */}
                <div className="mb-8 border-b border-slate-800 px-3 pb-6">
                    <h1 className="text-2xl font-bold">
                        Mahmud <span className="text-violet-400">Shop</span>
                    </h1>

                    <p className="mt-1 text-sm text-slate-400">
                        Admin Panel
                    </p>
                </div>

                {/* Navigation */}
                <nav className="space-y-3">
                    {sidebarLinks.map((item, index) => (
                        <div key={index}>

                            {item.link ? (
                                <Link
                                    href={item.link}
                                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-slate-300 transition hover:bg-violet-600 hover:text-white"
                                >
                                    {icons[item.label]}
                                    <span>{item.label}</span>
                                </Link>
                            ) : (
                                <div className="mt-4 flex items-center gap-3 px-4 py-2 text-sm font-semibold text-slate-400">
                                    {icons[item.label]}
                                    <span>{item.label}</span>
                                </div>
                            )}

                            {/* Submenu */}
                            {item.children && (
                                <div className="ml-5 mt-2 space-y-1 border-l border-slate-700 pl-4">

                                    {item.children.map((child, childIndex) => (
                                        <Link
                                            key={childIndex}
                                            href={child.link}
                                            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-violet-600 hover:text-white"
                                        >
                                            {child.label === "Add Product" ||
                                                child.label === "Send Email" ? (
                                                <Plus size={16} />
                                            ) : child.label === "Pending Orders" ? (
                                                <Clock size={16} />
                                            ) : (
                                                <List size={16} />
                                            )}

                                            {child.label}
                                        </Link>
                                    ))}

                                </div>
                            )}

                        </div>
                    ))}
                </nav>

                {/* Bottom Menu */}
                <div className="mt-10 border-t border-slate-800 pt-5">

                    <Link
                        href="/back-end/settings"
                        className="flex items-center gap-3 rounded-lg px-4 py-3 text-slate-300 hover:bg-violet-600 hover:text-white"
                    >
                        <Settings size={19} />
                        Settings
                    </Link>

                    <Link
                        href="/back-end/profile"
                        className="flex items-center gap-3 rounded-lg px-4 py-3 text-slate-300 hover:bg-violet-600 hover:text-white"
                    >
                        <User size={19} />
                        Profile
                    </Link>

                    <LogoutButton />

                </div>
            </aside>

            {/* Main Content */}
            <main className="min-w-0 p-5 md:p-8">

                <div className="mb-6 rounded-xl bg-white p-5 shadow-sm">
                    <h2 className="text-2xl font-bold text-slate-800">
                        Welcome To Dashboard
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage your store from one place.
                    </p>
                </div>

                {children}

            </main>
        </div>
    );
}