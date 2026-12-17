import { productPrice } from "./product-price";
import { productImagType } from "./productImag";

export type ProductType = {
    id: number;
    title: string;
    slug: string;
    image: string;
    featured: boolean;

    price_and_size: productPrice[];

    product_galleries?: productImagType[];
    product_images?: productImagType[];
    product_prices?: productPrice[];

    discount: number;
    discount_type: "percent" | "fixed";

    short_discreption: string;
ditals: string;

    category?: string;
};