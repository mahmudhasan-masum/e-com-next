type FnType = (
  price: number,
  discount: number,
  discount_type: "percent" | "fixed"
) => number;

export const productPriceAfterDiscount: FnType = (
  price,
  discount,
  discount_type
) => {
  if (discount_type === "fixed") {
    return price - discount;
  }

  const discountAmount = (discount / 100) * price;

  return price - discountAmount;
};