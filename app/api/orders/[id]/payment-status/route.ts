import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { supabaseAdmin } from "@/utils/supabase/admin";

const allowedStatuses = ["unpaid", "paid", "refunded"];

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        // Check Login
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        // Check Admin
        if (session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Admin access required" },
                { status: 403 }
            );
        }

        // Get Order ID
        const { id } = await params;
        const orderId = Number(id);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return NextResponse.json(
                { success: false, message: "Invalid order ID" },
                { status: 400 }
            );
        }

        // Get Request Body
        const body = await request.json();
        const { payment_status } = body;

        if (!allowedStatuses.includes(payment_status)) {
            return NextResponse.json(
                { success: false, message: "Invalid payment status" },
                { status: 400 }
            );
        }

        // Update Payment Status
        const { data, error } = await supabaseAdmin
            .from("orders")
            .update({ payment_status })
            .eq("id", orderId)
            .select("id, order_number, payment_status")
            .maybeSingle();

        if (error) {
            console.error("Payment update error:", error);

            return NextResponse.json(
                { success: false, message: "Failed to update payment status" },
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
            message: "Payment status updated successfully",
            data,
        });

    } catch (error) {
        console.error("Payment status API error:", error);

        return NextResponse.json(
            { success: false, message: "Something went wrong" },
            { status: 500 }
        );
    }
}