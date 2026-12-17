import { uploadToCloudinary } from "@/src/lib/cloudinary-upload";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export const instant = false;

export async function POST(request: Request) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session) {
            return Response.json(
                { success: false, message: "Please login first" },
                { status: 401 }
            );
        }

        if (session.user.role !== "admin") {
            return Response.json(
                { success: false, message: "Unauthorized" },
                { status: 403 }
            );
        }

        const formData = await request.formData();
        const image = formData.get("image");

        if (!(image instanceof File) || image.size === 0) {
            return Response.json(
                { success: false, message: "Please select an image" },
                { status: 400 }
            );
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(image.type)) {
            return Response.json(
                { success: false, message: "Only JPG, PNG and WebP images are allowed" },
                { status: 400 }
            );
        }

        if (image.size > 5 * 1024 * 1024) {
            return Response.json(
                { success: false, message: "Image must be smaller than 5MB" },
                { status: 400 }
            );
        }

        const result = await uploadToCloudinary(image, {
            folder: "profiles",
        });

        if (
            !result ||
            typeof result !== "object" ||
            !("url" in result) ||
            typeof result.url !== "string" ||
            !result.url
        ) {
            throw new Error("Image upload failed");
        }

        return Response.json({
            success: true,
            message: "Profile image uploaded successfully",
            image: result.url,
        });

    } catch (error) {
        console.error("PROFILE IMAGE UPLOAD ERROR:", error);

        return Response.json(
            {
                success: false,
                message: error instanceof Error
                    ? error.message
                    : "Image upload failed",
            },
            { status: 500 }
        );
    }
}