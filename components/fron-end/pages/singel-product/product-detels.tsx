"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import {
  ShoppingCart,
  Zap,
  MessageCircle,
  Phone,
  Plus,
  Minus,
  Check,
  Truck,
  ShieldCheck,
  Headphones,
  Sparkles,
} from "lucide-react";

import { ProductType } from "@/type/product";
import { productPrice } from "@/utils/product-price-range";
import { productDiscount } from "@/utils/product-dicount";
import { productPriceAfterDiscount } from "@/utils/productpriceAfterdescount";
import { generateEightDigitNumber } from "@/utils/generateEightDigitNumber";
import { useCartStore } from "@/provider/cart-provider";

type SelectedSize = {
  id: number;
  count: number;
  price: number;
  size: string;
};

export default function Productdetels({
  product,
}: {
  product: ProductType;
}) {
  const router = useRouter();

  const [selectedSizes, setSelectedSizes] = useState<SelectedSize[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isOrdering, setIsOrdering] = useState(false);

  const addToCart = useCartStore((state) => state.addToCart);

  const prices = product.product_prices ?? [];
  const discountType =
    product.discount_type === "percent" ? "percent" : "fixed";

  // Size Selection
  const handleSizeChange = (
    id: number,
    price: number,
    size: string
  ) => {
    setSelectedSizes((prev) =>
      prev.some((item) => item.id === id)
        ? prev.filter((item) => item.id !== id)
        : [...prev, { id, price, size, count: 1 }]
    );
  };

  // Increase Quantity
  const handleIncrement = (id: number) => {
    setSelectedSizes((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, count: item.count + 1 }
          : item
      )
    );
  };

  // Decrease Quantity
  const handleDecrement = (id: number) => {
    setSelectedSizes((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, count: Math.max(1, item.count - 1) }
          : item
      )
    );
  };

  // Add Selected Items To Cart
  const addSelectedItemsToCart = () => {
    selectedSizes.forEach((item) => {
      addToCart({
        id: generateEightDigitNumber(),
        product_id: product.id,
        title: product.title,
        image: product.image,
        slug: product.slug,
        price_and_size_id: item.id,
        mainPrice: item.price,
        discountPrice: productPriceAfterDiscount(
          item.price,
          product.discount,
          discountType
        ),
        size: item.size,
        discount: product.discount,
        discount_type:
          discountType === "percent" ? "persent" : "fixet",
        quantity: item.count,
      });
    });
  };

  // Add To Cart
  const handleAddToCart = () => {
    if (selectedSizes.length === 0) {
      toast.error("Please select a size first!");
      return;
    }

    try {
      setIsProcessing(true);
      addSelectedItemsToCart();
      toast.success("Product added to cart successfully!");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!");
    } finally {
      setIsProcessing(false);
    }
  };

  // Order Now
  const handleOrder = () => {
    if (selectedSizes.length === 0) {
      toast.error("Please select a size first!");
      return;
    }

    try {
      setIsOrdering(true);
      addSelectedItemsToCart();
      router.push("/checkout");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!");
      setIsOrdering(false);
    }
  };

  // Total Calculation
  const totalQuantity = selectedSizes.reduce(
    (total, item) => total + item.count,
    0
  );

  const totalPrice = selectedSizes.reduce(
    (total, item) =>
      total +
      productPriceAfterDiscount(
        item.price,
        product.discount,
        discountType
      ) *
      item.count,
    0
  );

  return (
    <div className="relative isolate h-full overflow-hidden rounded-2xl border border-amber-300/20 bg-[#0e0a08] p-4 text-white shadow-xl sm:p-5">

      {/* Background Effects */}
      <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-60 w-60 rounded-full bg-orange-600/20 blur-[80px]" />

      <div className="pointer-events-none absolute -bottom-24 -left-24 -z-10 h-60 w-60 rounded-full bg-amber-500/15 blur-[80px]" />

      <div className="relative flex h-full flex-col gap-4">

        {/* Product Header */}
        <div className="space-y-3">

          <div className="flex flex-wrap items-center gap-2">

            <span className="flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-white/5 px-3 py-1 text-[9px] font-semibold uppercase tracking-widest text-amber-200">
              <Sparkles size={12} />
              Premium Collection
            </span>

            {product.discount > 0 && (
              <span className="rounded-full bg-gradient-to-r from-orange-600 to-red-600 px-3 py-1 text-[10px] font-bold">
                {productDiscount(product.discount, discountType)} OFF
              </span>
            )}

          </div>

          <div>

            <h1 className="font-serif text-2xl font-bold leading-tight sm:text-3xl">
              {product.title}
            </h1>

            <p className="mt-1 text-xs text-stone-400">
              Quality, Comfort & Style — All in One.
            </p>

          </div>

          {/* Price */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-300/20 bg-gradient-to-r from-amber-500/10 to-white/5 px-4 py-3">

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-widest text-stone-400">
                Starting Price
              </p>

              <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-orange-500 bg-clip-text text-2xl font-extrabold text-transparent">
                ৳{productPrice(prices)}
              </span>
            </div>

            {product.discount > 0 && (
              <span className="rounded-full border border-red-400/30 bg-red-500/10 px-3 py-1 text-[10px] font-bold text-red-300">
                Save {productDiscount(product.discount, discountType)}
              </span>
            )}

          </div>

        </div>

        {/* Size Selection */}
        <div className="space-y-3">

          <div className="flex items-center justify-between gap-2">

            <div>
              <h2 className="font-serif text-lg font-semibold">
                Choose Your Size
              </h2>

              <p className="text-[10px] text-stone-400">
                Select one or more available sizes.
              </p>
            </div>

            <span className="shrink-0 rounded-full border border-amber-300/25 bg-amber-400/10 px-3 py-1 text-[10px] font-bold text-amber-300">
              {selectedSizes.length} Selected
            </span>

          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">

            {prices.map((item) => {
              const selected = selectedSizes.find(
                (size) => size.id === item.id
              );

              const discountPrice = productPriceAfterDiscount(
                item.price,
                product.discount,
                discountType
              );

              return (
                <div
                  key={item.id}
                  onClick={() =>
                    handleSizeChange(
                      item.id,
                      item.price,
                      item.size
                    )
                  }
                  className={`cursor-pointer rounded-xl border p-3 transition-all duration-200 ${selected
                      ? "border-amber-300 bg-amber-400/10 shadow-[0_0_20px_-8px_rgba(251,191,36,.6)]"
                      : "border-white/10 bg-white/5 hover:border-amber-300/50"
                    }`}
                >

                  <div className="flex items-center justify-between">

                    <span className="text-xs font-bold text-stone-200">
                      Size {item.size}
                    </span>

                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${selected
                          ? "border-amber-300 bg-amber-300 text-black"
                          : "border-white/20 text-transparent"
                        }`}
                    >
                      <Check size={12} />
                    </span>

                  </div>

                  <div className="mt-2">

                    <p className="text-lg font-extrabold">
                      ৳{discountPrice}
                    </p>

                    {product.discount > 0 && (
                      <p className="text-[10px] text-stone-500 line-through">
                        ৳{item.price}
                      </p>
                    )}

                  </div>

                  {/* Quantity */}
                  {selected && (
                    <div
                      className="mt-2 flex items-center justify-between rounded-full border border-white/10 bg-black/40 p-1"
                      onClick={(e) => e.stopPropagation()}
                    >

                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => handleDecrement(item.id)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                      >
                        <Minus size={12} />
                      </button>

                      <span className="text-xs font-bold text-amber-300">
                        {selected.count}
                      </span>

                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => handleIncrement(item.id)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-black hover:bg-amber-300"
                      >
                        <Plus size={12} />
                      </button>

                    </div>
                  )}

                </div>
              );
            })}

          </div>

        </div>

        {/* Selected Summary */}
        {selectedSizes.length > 0 && (
          <div className="flex items-center justify-between rounded-xl border border-amber-300/30 bg-gradient-to-r from-orange-600/15 to-amber-400/10 px-4 py-2">

            <div>
              <p className="text-xs font-semibold text-stone-200">
                Your Selection
              </p>

              <p className="text-[10px] text-stone-400">
                {totalQuantity} Items
              </p>
            </div>

            <div className="text-right">

              <p className="text-[10px] text-stone-400">
                Total Amount
              </p>

              <p className="text-xl font-extrabold text-amber-300">
                ৳{totalPrice}
              </p>

            </div>

          </div>
        )}

        {/* Product Description */}
        <div className="space-y-1 border-t border-white/10 pt-3">

          <h2 className="font-serif text-sm font-semibold">
            Product Description
          </h2>

          <p className="line-clamp-2 text-xs leading-5 text-stone-400">
            {product.short_discreption}
          </p>

          <p className="line-clamp-2 text-xs leading-5 text-stone-300">
            {product.ditals}
          </p>

        </div>

        {/* Order Buttons */}
        <div className="space-y-2 border-t border-white/10 pt-3">

          <div className="grid grid-cols-2 gap-2">

            <button
              type="button"
              disabled={isOrdering || isProcessing}
              onClick={handleOrder}
              className="flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f85606] to-[#c98a24] px-3 text-sm font-bold shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Zap size={17} />

              {isOrdering ? "Processing..." : "Order Now"}

            </button>

            <button
              type="button"
              disabled={isProcessing || isOrdering}
              onClick={handleAddToCart}
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-amber-300/50 bg-white/5 px-3 text-sm font-bold text-amber-200 transition hover:bg-amber-300 hover:text-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              <ShoppingCart size={17} />

              {isProcessing ? "Adding..." : "Add To Cart"}

            </button>

          </div>

          {/* Contact Buttons */}
          <div className="grid grid-cols-2 gap-2">

            <Link
              href="https://wa.me/8801817435781"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 items-center justify-center gap-2 rounded-full border border-green-500/40 bg-green-500/10 text-xs font-semibold text-green-300 transition hover:bg-green-600 hover:text-white"
            >
              <MessageCircle size={15} />
              WhatsApp
            </Link>

            <Link
              href="tel:+8801817435781"
              className="flex h-9 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 text-xs font-semibold transition hover:bg-white hover:text-black"
            >
              <Phone size={15} />
              Contact
            </Link>

          </div>

        </div>

        {/* Trust Badges */}
        <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3">

          {[
            { Icon: Truck, label: "Fast Delivery" },
            { Icon: ShieldCheck, label: "Secure Order" },
            { Icon: Headphones, label: "Easy Support" },
          ].map(({ Icon, label }) => (
            <div
              key={label}
              className="flex items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/5 px-1 py-2 text-center"
            >
              <Icon size={15} className="shrink-0 text-amber-300" />

              <span className="text-[9px] font-medium text-stone-300">
                {label}
              </span>
            </div>
          ))}

        </div>

      </div>
    </div>
  );
}