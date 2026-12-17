import type { productPrice as ProductPrice } from "@/type/product-price";

export const productPrice = (priceArr: ProductPrice[] = []) => {

  // Price না থাকলে
  if (!priceArr || priceArr.length === 0) {
    return "Price not available";
  }

  // শুধু Valid Price নেওয়া হবে
  const prices = priceArr
    .map((item) => Number(item.price))
    .filter((price) => Number.isFinite(price));

  if (prices.length === 0) {
    return "Price not available";
  }

  // একটি Price থাকলে
  if (prices.length === 1) {
    return `${prices[0]}`;
  }

  // সর্বনিম্ন এবং সর্বোচ্চ Price
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  return minPrice === maxPrice
    ? `${minPrice}`
    : `${minPrice} - ${maxPrice}`;
};