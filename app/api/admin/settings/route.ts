import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { supabaseAdmin } from "@/utils/supabase/admin";

async function checkAdmin() {
    const requestHeaders = await headers();

    const session = await auth.api.getSession({
        headers: requestHeaders,
    });

    return session?.user.role === "admin";
}

// GET SETTINGS
export async function GET() {
    try {
        if (!(await checkAdmin())) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 403 }
            );
        }

        const { data, error } = await supabaseAdmin
            .from("store_settings")
            .select("*")
            .limit(1)
            .maybeSingle();

        if (error) throw error;

        return NextResponse.json({
            success: true,
            settings: data,
        });
    } catch (error) {
        console.error("Get settings error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to load settings" },
            { status: 500 }
        );
    }
}

// UPDATE SETTINGS
export async function PUT(request: Request) {
    try {
        if (!(await checkAdmin())) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 403 }
            );
        }

        const body = await request.json();

        const {
            store_name,
            store_email,
            store_phone,
            store_address,
            store_logo,
            currency,
            delivery_charge,
            website_title,
            website_description,
        } = body;

        if (
            typeof store_name !== "string" ||
            !store_name.trim() ||
            !["BDT", "USD", "INR"].includes(currency) ||
            !Number.isFinite(Number(delivery_charge)) ||
            Number(delivery_charge) < 0
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid settings data" },
                { status: 400 }
            );
        }

        const { data: existing, error: readError } = await supabaseAdmin
            .from("store_settings")
            .select("id")
            .limit(1)
            .maybeSingle();

        if (readError) throw readError;

        const settingsData = {
            store_name: store_name.trim(),
            store_email,
            store_phone,
            store_address,
            store_logo,
            currency,
            delivery_charge: Number(delivery_charge),
            website_title,
            website_description,
            updated_at: new Date().toISOString(),
        };

        const query = existing
            ? supabaseAdmin
                .from("store_settings")
                .update(settingsData)
                .eq("id", existing.id)
            : supabaseAdmin
                .from("store_settings")
                .insert(settingsData);

        const { error } = await query;

        if (error) throw error;

        return NextResponse.json({
            success: true,
            message: "Settings updated successfully",
        });
    } catch (error) {
        console.error("Update settings error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update settings" },
            { status: 500 }
        );
    }
}