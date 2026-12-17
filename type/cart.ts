export type CartType = {
  id: number;
  product_id: number;
  title: string;
  image: string;
  slug: string;

  price_and_size_id: number;

  mainPrice: number;
  discountPrice: number;

  size: string;

  discount: number;
  discount_type: "persent" | "fixet";

  quantity: number;
};