export const productDiscount = (
  discountAmount: number,
  discountType: "percent" | "fixed"
) => {
  if (discountType === "fixed") {
    return `Discount: ৳ ${discountAmount}`;
  }

  return `Discount: ${discountAmount}%`;
};