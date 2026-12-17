import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/utils/supabase/admin";

export async function GET() {
    try {
        const { data, error } = await supabaseAdmin
            .from("store_settings")
            .select(`
                store_name,
                store_logo,
                store_email,
                store_phone,
                store_address,
                delivery_charge
            `)
            .limit(1)
            .maybeSingle();

        if (error) {
            return NextResponse.json(
                {
                    success: false,
                    message: error.message,
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            settings: data,
        });
    } catch {
        return NextResponse.json(
            {
                success: false,
                message: "Failed to load store settings",
            },
            { status: 500 }
        );
    }
}