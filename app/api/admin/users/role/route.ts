import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export async function PATCH(request: Request) {
    try {
        const requestHeaders = await headers();

        const session = await auth.api.getSession({
            headers: requestHeaders,
        });

        if (!session || session.user.role !== "admin") {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 403 }
            );
        }

        const { userId, role } = await request.json();

        if (
            typeof userId !== "string" ||
            !["user", "admin"].includes(role)
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid user ID or role" },
                { status: 400 }
            );
        }

        if (userId === session.user.id) {
            return NextResponse.json(
                { success: false, message: "You cannot change your own role" },
                { status: 400 }
            );
        }

        await auth.api.setRole({
            body: {
                userId,
                role,
            },
            headers: requestHeaders,
        });

        return NextResponse.json({
            success: true,
            message: "User role updated successfully",
        });

    } catch (error) {
        console.error("Role update error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to update user role" },
            { status: 500 }
        );
    }
}