import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { supabaseAdmin } from "@/utils/supabase/admin";

type OrderRequestItem = {
    product_id: number;
    price_and_size_id: number;
    quantity: number;
};

type OrderRequest = {
    customer_name: string;
    customer_phone: string;
    customer_email?: string;
    district: string;
    shipping_address: string;
    notes?: string;
    payment_method: "cod" | "bkash" | "nagad";
    carts: OrderRequestItem[];
};

const allowedPaymentMethods = ["cod", "bkash", "nagad"];

export async function POST(request: NextRequest) {
    try {
        const body: OrderRequest = await request.json();

        const {
            customer_name,
            customer_phone,
            customer_email,
            district,
            shipping_address,
            notes,
            payment_method,
            carts,
        } = body;

        // 1. Customer validation
        if (
            !customer_name?.trim() ||
            !customer_phone?.trim() ||
            !district?.trim() ||
            !shipping_address?.trim()
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "All required fields are required.",
                },
                { status: 400 }
            );
        }

        if (!/^01[3-9]\d{8}$/.test(customer_phone)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid phone number.",
                },
                { status: 400 }
            );
        }

        if (
            customer_email &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer_email)
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid email address.",
                },
                { status: 400 }
            );
        }

        // 2. Payment method validation
        if (!allowedPaymentMethods.includes(payment_method)) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid payment method.",
                },
                { status: 400 }
            );
        }

        // 3. Cart validation
        if (
            !Array.isArray(carts) ||
            carts.length === 0 ||
            carts.length > 30
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Invalid cart.",
                },
                { status: 400 }
            );
        }

        for (const item of carts) {
            if (
                !Number.isSafeInteger(item.product_id) ||
                item.product_id <= 0 ||
                !Number.isSafeInteger(item.price_and_size_id) ||
                item.price_and_size_id <= 0 ||
                !Number.isSafeInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > 50
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid product information.",
                    },
                    { status: 400 }
                );
            }
        }

        // 4. Get unique product IDs and price IDs
        const productIds = [
            ...new Set(carts.map((item) => item.product_id)),
        ];

        const priceIds = [
            ...new Set(carts.map((item) => item.price_and_size_id)),
        ];

        // 5. Fetch actual products
        const { data: products, error: productError } =
            await supabaseAdmin
                .from("products")
                .select("id, title, image, discount, discount_type")
                .in("id", productIds);

        if (productError) throw productError;

        if (!products || products.length !== productIds.length) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Some products are unavailable.",
                },
                { status: 400 }
            );
        }

        // 6. Fetch actual product prices
        const { data: prices, error: priceError } =
            await supabaseAdmin
                .from("product_prices")
                .select("id, product_id, size, price")
                .in("id", priceIds);

        if (priceError) throw priceError;

        if (!prices || prices.length !== priceIds.length) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Some product sizes are unavailable.",
                },
                { status: 400 }
            );
        }

        // 7. Calculate order items
        const orderItems = [];

        let subtotal = 0;

        for (const cartItem of carts) {
            const product = products.find(
                (item) => item.id === cartItem.product_id
            );

            const price = prices.find(
                (item) =>
                    item.id === cartItem.price_and_size_id &&
                    item.product_id === cartItem.product_id
            );

            if (!product || !price) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid product or size.",
                    },
                    { status: 400 }
                );
            }

            const mainPrice = Number(price.price);
            const discount = Number(product.discount) || 0;

            if (!Number.isFinite(mainPrice) || mainPrice < 0) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Invalid product price.",
                    },
                    { status: 400 }
                );
            }

            let discountPrice = mainPrice;

            if (product.discount_type === "persent") {
                if (discount < 0 || discount > 100) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: "Invalid product discount.",
                        },
                        { status: 400 }
                    );
                }

                discountPrice =
                    mainPrice - (mainPrice * discount) / 100;
            } else if (product.discount_type === "fixet") {
                if (discount < 0) {
                    return NextResponse.json(
                        {
                            success: false,
                            message: "Invalid product discount.",
                        },
                        { status: 400 }
                    );
                }

                discountPrice = Math.max(
                    0,
                    mainPrice - discount
                );
            }

            discountPrice =
                Math.round(discountPrice * 100) / 100;

            const itemTotal =
                discountPrice * cartItem.quantity;

            subtotal += itemTotal;

            orderItems.push({
                product_id: product.id,
                product_name: product.title,
                product_image: product.image,
                size: price.size,
                quantity: cartItem.quantity,
                unit_price: discountPrice,
                total_price: itemTotal,
            });
        }

        // 8. Get dynamic delivery charge from store settings
        const { data: settings, error: settingsError } =
            await supabaseAdmin
                .from("store_settings")
                .select("delivery_charge")
                .limit(1)
                .maybeSingle();

        if (settingsError) throw settingsError;

        const deliveryCharge = Number(
            settings?.delivery_charge ?? 0
        );

        if (
            !Number.isFinite(deliveryCharge) ||
            deliveryCharge < 0
        ) {
            throw new Error("Invalid store delivery charge.");
        }

        // 9. Calculate total
        subtotal = Math.round(subtotal * 100) / 100;

        const total = Math.round(
            (subtotal + deliveryCharge) * 100
        ) / 100;

        // 10. Generate order number
        const orderNumber = `MS-${randomUUID()
            .slice(0, 8)
            .toUpperCase()}`;

        // 11. Insert order
        const { data: order, error: orderError } =
            await supabaseAdmin
                .from("orders")
                .insert({
                    order_number: orderNumber,
                    customer_name: customer_name.trim(),
                    customer_phone: customer_phone.trim(),
                    customer_email:
                        customer_email?.trim() || null,

                    shipping_address:
                        `District: ${district}\nAddress: ${shipping_address.trim()}`,

                    subtotal,
                    delivery_charge: deliveryCharge,
                    total,

                    payment_method,
                    payment_status: "unpaid",
                    order_status: "pending",

                    notes: notes?.trim() || null,
                })
                .select()
                .single();

        if (orderError) throw orderError;

        // 12. Insert order items
        const finalOrderItems = orderItems.map((item) => ({
            ...item,
            order_id: order.id,
        }));

        const { error: itemsError } =
            await supabaseAdmin
                .from("order_items")
                .insert(finalOrderItems);

        if (itemsError) {
            await supabaseAdmin
                .from("orders")
                .delete()
                .eq("id", order.id);

            throw itemsError;
        }

        // 13. Success response
        return NextResponse.json(
            {
                success: true,
                message: "Order placed successfully!",
                order_id: order.id,
                order_number: order.order_number,
                payment_method: order.payment_method,
                subtotal,
                delivery_charge: deliveryCharge,
                total,
            },
            { status: 201 }
        );

    } catch (error) {
        console.error("ORDER_CREATE_ERROR:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to place order. Please try again.",
            },
            { status: 500 }
        );
    }
}