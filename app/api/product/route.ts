
import { uploadToCloudinary } from "@/src/lib/cloudinary-upload";
import { createClient } from "@/utils/supabase/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

// --------------------------------
// Types
// --------------------------------

type PriceType = {
    size: string;
    price: number;
};

type GalleryType = {
    id: number;
    src: string;
    alt: string;
};

type CloudinaryResponse = {
    url?: string;
};

type AdminCheck =
    | { authorized: true }
    | {
        authorized: false;
        status: 401 | 403;
        message: string;
    };

// --------------------------------
// Helper Functions
// --------------------------------

async function verifyAdmin(): Promise<AdminCheck> {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return {
            authorized: false,
            status: 401,
            message: "Please login first",
        };
    }

    if (session.user.role !== "admin") {
        return {
            authorized: false,
            status: 403,
            message: "You are not authorized",
        };
    }

    return { authorized: true };
}

function parseJSON<T>(
    value: FormDataEntryValue | null
): T | null {
    if (typeof value !== "string") return null;

    try {
        return JSON.parse(value) as T;
    } catch {
        return null;
    }
}

function parseNumber(
    value: FormDataEntryValue | null
): number {
    if (typeof value !== "string") return NaN;
    return Number(value);
}

function errorResponse(message: string, status = 400) {
    return Response.json(
        {
            status: false,
            message,
        },
        { status }
    );
}

function isValidImage(file: File) {
    const acceptedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
    ];

    return (
        file.size > 0 &&
        file.size <= 5 * 1024 * 1024 &&
        acceptedTypes.includes(file.type)
    );
}

async function uploadProductImage(
    file: File
): Promise<string> {
    const response = await uploadToCloudinary(
        file,
        {
            folder: "products",
        }
    ) as CloudinaryResponse;

    if (!response?.url) {
        throw new Error("Image upload failed");
    }

    return response.url;
}

// --------------------------------
// Product Validation
// --------------------------------

function validateProduct(formData: FormData) {
    const title = formData.get("title");
    const slug = formData.get("slug");
    const featured = formData.get("featured");

    const discount = parseNumber(
        formData.get("discount")
    );

    const discountType = formData.get("discount_type");

    const shortDescription = formData.get(
        "short_description"
    );

    const details = formData.get("details");

    return (
        typeof title === "string" &&
        title.trim().length >= 3 &&

        typeof slug === "string" &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) &&

        (featured === "true" || featured === "false") &&

        Number.isFinite(discount) &&
        discount >= 0 &&

        (
            discountType === "percent" ||
            discountType === "fixed"
        ) &&

        !(
            discountType === "percent" &&
            discount > 100
        ) &&

        typeof shortDescription === "string" &&
        shortDescription.trim().length >= 1 &&

        typeof details === "string" &&
        details.trim().length >= 1
    );
}

// --------------------------------
// Price Validation
// --------------------------------

function validatePrices(
    prices: PriceType[] | null
): prices is PriceType[] {
    if (!Array.isArray(prices) || prices.length === 0) {
        return false;
    }

    const sizes = ["S", "M", "L", "XL", "XXL"];

    return (
        prices.every((item) =>
            sizes.includes(item.size) &&
            Number.isFinite(item.price) &&
            item.price > 0
        ) &&

        new Set(
            prices.map((item) => item.size)
        ).size === prices.length
    );
}

// ================================================
// CREATE PRODUCT
// POST /api/product
// ================================================

export async function POST(request: Request) {
    try {
        const permission = await verifyAdmin();

        if (!permission.authorized) {
            return errorResponse(
                permission.message,
                permission.status
            );
        }

        // Supabase Client
        const db = await createClient();

        const formData = await request.formData();

        if (!validateProduct(formData)) {
            return errorResponse(
                "Invalid product information"
            );
        }

        const image = formData.get("image");

        if (
            !(image instanceof File) ||
            !isValidImage(image)
        ) {
            return errorResponse(
                "Valid product image is required"
            );
        }

        const price_and_size =
            parseJSON<PriceType[]>(
                formData.get("price_and_size")
            );

        if (!validatePrices(price_and_size)) {
            return errorResponse(
                "Invalid price and size information"
            );
        }

        const product_image_gallery = formData
            .getAll("product_image_gallery")
            .filter(
                (item): item is File =>
                    item instanceof File &&
                    item.size > 0
            );

        if (
            product_image_gallery.some(
                (file) => !isValidImage(file)
            )
        ) {
            return errorResponse(
                "Invalid gallery image"
            );
        }

        const mainImageUrl =
            await uploadProductImage(image);

        const galleryUrls = await Promise.all(
            product_image_gallery.map(
                (file) => uploadProductImage(file)
            )
        );

        const productPayload = {
            title: formData.get("title"),
            slug: formData.get("slug"),
            image: mainImageUrl,

            ficher:
                formData.get("featured") === "true",

            discount: parseNumber(
                formData.get("discount")
            ),

            discount_type:
                formData.get("discount_type"),

            short_discreption:
                formData.get("short_description"),

            ditals:
                formData.get("details"),
        };

        const {
            data: productData,
            error: productError
        } = await db
            .from("products")
            .insert(productPayload)
            .select()
            .single();

        if (productError) {
            throw productError;
        }

        const pricePayload = price_and_size.map(
            (item) => ({
                size: item.size,
                price: item.price,
                product_id: productData.id,
            })
        );

        const {
            error: priceError
        } = await db
            .from("product_prices")
            .insert(pricePayload);

        if (priceError) {
            throw priceError;
        }

        if (galleryUrls.length > 0) {
            const galleryPayload = galleryUrls.map(
                (url) => ({
                    src: url,
                    alt: productData.title,
                    product_id: productData.id,
                })
            );

            const {
                error: galleryError
            } = await db
                .from("product_images")
                .insert(galleryPayload);

            if (galleryError) {
                throw galleryError;
            }
        }

        return Response.json(
            {
                status: true,
                message: "Product created successfully",
                data: productData,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error(
            "CREATE PRODUCT ERROR:",
            error
        );

        return Response.json(
            {
                status: false,
                message:
                    error instanceof Error
                        ? error.message
                        : "Product creation failed",
            },
            { status: 500 }
        );
    }
}

// ================================================
// UPDATE PRODUCT
// PATCH /api/product
// ================================================

export async function PATCH(request: Request) {
    try {
        const permission = await verifyAdmin();

        if (!permission.authorized) {
            return errorResponse(
                permission.message,
                permission.status
            );
        }

        // Supabase Client
        const db = await createClient();

        const formData = await request.formData();

        const productId = parseNumber(
            formData.get("id")
        );

        if (
            !Number.isInteger(productId) ||
            productId <= 0
        ) {
            return errorResponse(
                "Invalid product ID"
            );
        }

        if (!validateProduct(formData)) {
            return errorResponse(
                "Invalid product information"
            );
        }

        const {
            data: existingProduct,
            error: fetchError
        } = await db
            .from("products")
            .select("id, image")
            .eq("id", productId)
            .single();

        if (fetchError || !existingProduct) {
            return errorResponse(
                "Product not found",
                404
            );
        }

        const price_and_size =
            parseJSON<PriceType[]>(
                formData.get("price_and_size")
            );

        if (!validatePrices(price_and_size)) {
            return errorResponse(
                "Invalid price and size"
            );
        }

        const existing_gallery =
            parseJSON<GalleryType[]>(
                formData.get("existing_gallery")
            );

        if (
            !Array.isArray(existing_gallery) ||
            existing_gallery.some(
                (item) =>
                    !Number.isInteger(item.id) ||
                    item.id <= 0
            ) ||
            new Set(
                existing_gallery.map(
                    (item) => item.id
                )
            ).size !== existing_gallery.length
        ) {
            return errorResponse(
                "Invalid existing gallery"
            );
        }

        const {
            data: currentGallery,
            error: galleryFetchError
        } = await db
            .from("product_images")
            .select("id")
            .eq("product_id", productId);

        if (galleryFetchError) {
            throw galleryFetchError;
        }

        const currentGalleryIds =
            (currentGallery ?? []).map(
                (item) => item.id
            );

        const retainedGalleryIds =
            existing_gallery.map(
                (item) => item.id
            );

        if (
            retainedGalleryIds.some(
                (id) => !currentGalleryIds.includes(id)
            )
        ) {
            return errorResponse(
                "Invalid gallery image reference"
            );
        }

        const imageValue = formData.get("image");

        const newImage =
            imageValue instanceof File &&
                imageValue.size > 0
                ? imageValue
                : null;

        if (newImage && !isValidImage(newImage)) {
            return errorResponse(
                "Invalid main image"
            );
        }

        const newGalleryFiles = formData
            .getAll("product_image_gallery")
            .filter(
                (item): item is File =>
                    item instanceof File &&
                    item.size > 0
            );

        if (
            newGalleryFiles.some(
                (file) => !isValidImage(file)
            )
        ) {
            return errorResponse(
                "Invalid gallery images"
            );
        }

        if (
            retainedGalleryIds.length === 0 &&
            newGalleryFiles.length === 0
        ) {
            return errorResponse(
                "At least one gallery image is required"
            );
        }

        const mainImageUrl = newImage
            ? await uploadProductImage(newImage)
            : existingProduct.image;

        const galleryUrls = await Promise.all(
            newGalleryFiles.map(
                (file) => uploadProductImage(file)
            )
        );

        const productPayload = {
            title: formData.get("title"),
            slug: formData.get("slug"),
            image: mainImageUrl,

            ficher:
                formData.get("featured") === "true",

            discount: parseNumber(
                formData.get("discount")
            ),

            discount_type:
                formData.get("discount_type"),

            short_discreption:
                formData.get("short_description"),

            ditals:
                formData.get("details"),
        };

        const {
            error: updateError
        } = await db
            .from("products")
            .update(productPayload)
            .eq("id", productId);

        if (updateError) {
            throw updateError;
        }

        const {
            error: deletePriceError
        } = await db
            .from("product_prices")
            .delete()
            .eq("product_id", productId);

        if (deletePriceError) {
            throw deletePriceError;
        }

        const pricePayload = price_and_size.map(
            (item) => ({
                size: item.size,
                price: item.price,
                product_id: productId,
            })
        );

        const {
            error: insertPriceError
        } = await db
            .from("product_prices")
            .insert(pricePayload);

        if (insertPriceError) {
            throw insertPriceError;
        }

        const removedGalleryIds =
            currentGalleryIds.filter(
                (id) => !retainedGalleryIds.includes(id)
            );

        if (removedGalleryIds.length > 0) {
            const {
                error: deleteGalleryError
            } = await db
                .from("product_images")
                .delete()
                .eq("product_id", productId)
                .in("id", removedGalleryIds);

            if (deleteGalleryError) {
                throw deleteGalleryError;
            }
        }

        if (galleryUrls.length > 0) {
            const galleryPayload = galleryUrls.map(
                (url) => ({
                    src: url,
                    alt: String(
                        formData.get("title")
                    ),
                    product_id: productId,
                })
            );

            const {
                error: insertGalleryError
            } = await db
                .from("product_images")
                .insert(galleryPayload);

            if (insertGalleryError) {
                throw insertGalleryError;
            }
        }

        return Response.json(
            {
                status: true,
                message: "Product updated successfully",
            },
            { status: 200 }
        );

    } catch (error) {
        console.error(
            "UPDATE PRODUCT ERROR:",
            error
        );

        return Response.json(
            {
                status: false,
                message:
                    error instanceof Error
                        ? error.message
                        : "Product update failed",
            },
            { status: 500 }
        );
    }
}

// ================================================
// DELETE PRODUCT
// DELETE /api/product?id=10
// ================================================

export async function DELETE(request: Request) {
    try {
        const permission = await verifyAdmin();

        if (!permission.authorized) {
            return errorResponse(
                permission.message,
                permission.status
            );
        }

        const { searchParams } = new URL(request.url);

        const productId = Number(
            searchParams.get("id")
        );

        if (
            !Number.isInteger(productId) ||
            productId <= 0
        ) {
            return errorResponse(
                "Invalid product ID"
            );
        }

        // Supabase Client
        const db = await createClient();

        const {
            data: product,
            error: fetchError
        } = await db
            .from("products")
            .select("id")
            .eq("id", productId)
            .maybeSingle();

        if (fetchError) {
            throw fetchError;
        }

        if (!product) {
            return errorResponse(
                "Product not found",
                404
            );
        }

        const {
            error: deleteError
        } = await db
            .from("products")
            .delete()
            .eq("id", productId);

        if (deleteError) {
            throw deleteError;
        }

        return Response.json({
            status: true,
            message: "Product deleted successfully",
        });

    } catch (error) {
        console.error(
            "DELETE PRODUCT ERROR:",
            error
        );

        return Response.json(
            {
                status: false,
                message: "Product deletion failed",
            },
            { status: 500 }
        );
    }
}
