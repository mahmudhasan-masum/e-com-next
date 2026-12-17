
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { auth } from "@/lib/auth";

export async function GET(request: Request) {
    // Prevent prerendering before accessing request data
    await connection();

    try {
        const requestHeaders = request.headers;

        const session = await auth.api.getSession({
            headers: requestHeaders,
        });

        if (!session) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Unauthorized",
                },
                { status: 401 }
            );
        }

        if (session.user.role !== "admin") {
            return NextResponse.json(
                {
                    success: false,
                    message: "Admin access required",
                },
                { status: 403 }
            );
        }

        const result = await auth.api.listUsers({
            query: {
                limit: 100,
                sortBy: "createdAt",
                sortDirection: "desc",
            },
            headers: requestHeaders,
        });

        return NextResponse.json({
            success: true,
            users: result.users,
            total: result.total,
        });

    } catch (error) {
        console.error("Get users error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch users",
            },
            { status: 500 }
        );
    }
}
