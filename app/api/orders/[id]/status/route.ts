import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { supabaseAdmin } from "@/utils/supabase/admin";

const allowedStatuses = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
];

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // Admin authentication check
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        if (session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        const { id } = await params;
        const orderId = Number(id);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return NextResponse.json(
                { success: false, message: "Invalid order ID" },
                { status: 400 }
            );
        }

        const body = await request.json();
        const { order_status } = body;

        if (!allowedStatuses.includes(order_status)) {
            return NextResponse.json(
                { success: false, message: "Invalid order status" },
                { status: 400 }
            );
        }

        const { data, error } = await supabaseAdmin
            .from("orders")
            .update({ order_status })
            .eq("id", orderId)
            .select("id, order_number, order_status")
            .maybeSingle();

        if (error) {
            console.error("ORDER STATUS ERROR:", error);

            return NextResponse.json(
                { success: false, message: "Failed to update order status" },
                { status: 500 }
            );
        }

        if (!data) {
            return NextResponse.json(
                { success: false, message: "Order not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Order status updated successfully",
            data,
        });
    } catch (error) {
        console.error("STATUS API ERROR:", error);

        return NextResponse.json(
            { success: false, message: "Something went wrong" },
            { status: 500 }
        );
    }
}