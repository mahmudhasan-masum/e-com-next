export type OrderItemType = {
    id: number;
    order_id: number;
    product_id: number | null;
    product_name: string;
    product_image: string | null;
    size: string | null;
    quantity: number;
    unit_price: number;
    total_price: number;
    created_at: string | null;
};

export type OrderType = {
    id: number;
    order_number: string;

    customer_name: string;
    customer_phone: string;
    customer_email: string | null;

    shipping_address: string;

    subtotal: number;
    delivery_charge: number;
    total: number;

    payment_method: string;
    payment_status: string;

    order_status: string;

    notes: string | null;

    created_at: string | null;

    order_items?: OrderItemType[];
};