
"use server";

import { createClient } from "@/utils/supabase/server";

// Get Products With Pagination
export async function getProductsWithRange(
    from = 0,
    to = 20
) {
    const db = await createClient();

    const data = await db
        .from("products")
        .select(
            `
            *,
            product_prices(*),
            product_images(*)
        `,
            { count: "exact" }
        )
        .order("id", { ascending: true })
        .range(from, to);

    return data;
}

// Get Single Product By Slug
export async function getSingleProductBySlug(
    slug: string
) {
    const db = await createClient();

    console.log("Received Slug:", slug);

    const result = await db
        .from("products")
        .select(`
            *,
            product_prices(*),
            product_images(*)
        `)
        .eq("slug", slug.trim())
        .maybeSingle();

    console.log("Product Data:", result.data);
    console.log("Product Error:", result.error);

    return result;
}

// Get Related Products
export async function relatedProducts(
    category_name: string
) {
    const db = await createClient();

    const data = await db
        .from("products")
        .select(
            `
            *,
            product_prices(*),
            product_images(*)
        `,
            { count: "exact" }
        )
        .order("id", { ascending: true })
        .range(0, 3);

    return data;
}
