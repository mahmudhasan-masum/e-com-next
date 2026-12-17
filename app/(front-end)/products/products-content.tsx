/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Home,
  ChevronRight,
  ShoppingBag,
  SlidersHorizontal,
  RotateCcw,
  X,
  PackageSearch,
} from "lucide-react";

import { ProductType } from "@/type/product";
import ProductCart from "@/components/fron-end/shared/productCart";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useCartStore } from "@/provider/cart-provider";

type ProductsContentProps = {
  products: ProductType[];
  totalCount: number;
};

type SortType = "newest" | "oldest" | "low" | "high";

const MAX_PRICE_FALLBACK = 5000;

// প্রোডাক্টের সবচেয়ে কম দাম
const getMinPrice = (product: ProductType) => {
  const prices = (product.product_prices ?? []).map((p) => p.price);
  return prices.length ? Math.min(...prices) : 0;
};

// প্রোডাক্টের তৈরির সময় (created_at / createdAt থাকলে)
const getTime = (product: ProductType) => {
  const p = product as any;
  const raw = p.created_at ?? p.createdAt;
  return raw ? new Date(raw).getTime() : 0;
};

export default function ProductsContent({
  products,
  totalCount,
}: ProductsContentProps) {
  // Cart
  const carts = useCartStore((state) => state.carts);
  const cartCount = carts.reduce((total, item) => total + item.quantity, 0);

  // ডাটাবেস থেকে ক্যাটাগরি
  const categories = useMemo(
    () =>
      Array.from(
        new Set(products.map((product) => product.category).filter(Boolean))
      ) as string[],
    [products]
  );

  // সবচেয়ে বেশি দাম (স্লাইডারের সীমা)
  const highestPrice = useMemo(() => {
    const max = Math.max(0, ...products.map(getMinPrice));
    return max > 0 ? Math.ceil(max / 100) * 100 : MAX_PRICE_FALLBACK;
  }, [products]);

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(highestPrice);
  const [sortBy, setSortBy] = useState<SortType>("newest");
  const [showFilters, setShowFilters] = useState(false);

  // ক্যাটাগরি সিলেক্ট / আনসিলেক্ট
  const handleCategoryChange = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((item) => item !== category)
        : [...prev, category]
    );
  };

  // রিসেট
  const handleReset = () => {
    setSelectedCategories([]);
    setMaxPrice(highestPrice);
    setSortBy("newest");
  };

  // ফিল্টার + সর্ট
  const filteredProducts = useMemo(() => {
    const result = products
      .map((product, index) => ({ product, index }))
      .filter(({ product }) => {
        const categoryMatch =
          selectedCategories.length === 0 ||
          (product.category !== undefined &&
            selectedCategories.includes(product.category));

        const prices = product.product_prices ?? [];
        const priceMatch =
          prices.length === 0 || prices.some((item) => item.price <= maxPrice);

        return categoryMatch && priceMatch;
      });

    result.sort((a, b) => {
      switch (sortBy) {
        case "low":
          return getMinPrice(a.product) - getMinPrice(b.product);
        case "high":
          return getMinPrice(b.product) - getMinPrice(a.product);
        case "oldest": {
          const diff = getTime(a.product) - getTime(b.product);
          return diff !== 0 ? diff : b.index - a.index;
        }
        default: {
          const diff = getTime(b.product) - getTime(a.product);
          return diff !== 0 ? diff : a.index - b.index;
        }
      }
    });

    return result.map((item) => item.product);
  }, [products, selectedCategories, maxPrice, sortBy]);

  const hasActiveFilters =
    selectedCategories.length > 0 || maxPrice < highestPrice;

  return (
    <div className="min-h-screen bg-[#fffaf5]">
      {/* Category Navbar */}
      <nav className="bg-gradient-to-r from-[#f85606] via-[#ff6a1a] to-[#ff8a2b] text-white shadow-md">
        <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-1 overflow-x-auto text-sm font-medium [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Link
              href="/"
              className="whitespace-nowrap rounded-full px-3 py-1.5 transition hover:bg-white/20"
            >
              Home
            </Link>

            <button
              onClick={() => setSelectedCategories([])}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 transition ${selectedCategories.length === 0
                  ? "bg-white text-[#f85606]"
                  : "hover:bg-white/20"
                }`}
            >
              All Panjabi
            </button>

            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategories([category])}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 transition ${selectedCategories.length === 1 &&
                    selectedCategories[0] === category
                    ? "bg-white text-[#f85606]"
                    : "hover:bg-white/20"
                  }`}
              >
                {category}
              </button>
            ))}

            <Link
              href="/contact"
              className="whitespace-nowrap rounded-full px-3 py-1.5 transition hover:bg-white/20"
            >
              Contact
            </Link>
          </div>

          <Link
            href="/track-order"
            className="hidden shrink-0 rounded-full border border-white/70 px-4 py-1 text-xs font-semibold transition hover:bg-white hover:text-[#f85606] sm:block"
          >
            Track Order
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 px-4 py-3 text-sm">
          <Link href="/" aria-label="Home">
            <Home
              size={15}
              className="text-gray-500 transition hover:text-[#f85606]"
            />
          </Link>
          <ChevronRight size={14} className="text-gray-400" />
          <span className="font-semibold text-[#f85606]">Products</span>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 gap-5 px-4 pb-10 md:grid-cols-[240px_1fr]">
          {/* Sidebar */}
          <aside
            className={`h-fit overflow-hidden rounded-xl border border-[#f85606]/15 bg-white shadow-sm ${showFilters ? "block" : "hidden"
              } md:block`}
          >
            {/* Filter Header */}
            <div className="flex items-center justify-between border-b border-[#f85606]/15 bg-[#fff1e5] px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#1f1f1f]">
                <SlidersHorizontal size={16} className="text-[#f85606]" />
                Filters
              </div>

              <button
                onClick={handleReset}
                className="flex items-center gap-1 text-xs font-medium text-gray-600 transition hover:text-[#f85606]"
              >
                <RotateCcw size={12} />
                Reset
              </button>
            </div>

            <div className="space-y-5 p-4">
              {/* Categories */}
              <div>
                <h4 className="mb-3 text-sm font-bold text-[#1f1f1f]">
                  Categories
                </h4>

                {categories.length === 0 && (
                  <p className="text-xs text-gray-400">
                    কোনো ক্যাটাগরি নেই
                  </p>
                )}

                <div className="space-y-2.5">
                  {categories.map((category, index) => (
                    <div className="flex items-center gap-2" key={category}>
                      <Checkbox
                        id={`category-${index}`}
                        checked={selectedCategories.includes(category)}
                        onCheckedChange={() => handleCategoryChange(category)}
                        className="border-gray-300 data-[state=checked]:border-[#f85606] data-[state=checked]:bg-[#f85606] data-[state=checked]:text-white"
                      />

                      <Label
                        htmlFor={`category-${index}`}
                        className="cursor-pointer text-sm text-gray-700"
                      >
                        {category}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <hr className="border-[#f85606]/15" />

              {/* Price Range */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-[#1f1f1f]">
                  Price Range
                </h3>

                <div className="mb-2 flex justify-between text-xs">
                  <span className="text-gray-500">Maximum price</span>
                  <span className="font-bold text-[#f85606]">৳{maxPrice}</span>
                </div>

                <input
                  type="range"
                  min="0"
                  max={highestPrice}
                  step="100"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full cursor-pointer accent-[#f85606]"
                />

                <div className="mt-2 flex justify-between text-xs text-gray-500">
                  <span>৳0</span>
                  <span>৳{highestPrice}</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Products Section */}
          <main className="min-w-0">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f85606]/15 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-3">
                {/* Mobile filter toggle */}
                <button
                  onClick={() => setShowFilters((prev) => !prev)}
                  className="flex items-center gap-1.5 rounded-md bg-[#f85606] px-3 py-2 text-xs font-semibold text-white md:hidden"
                >
                  <SlidersHorizontal size={14} />
                  {showFilters ? "Hide" : "Filters"}
                </button>

                <div>
                  <h2 className="text-sm font-bold text-[#1f1f1f]">
                    {filteredProducts.length} Products
                  </h2>

                  <p className="text-xs text-gray-500">
                    Showing {filteredProducts.length} of {totalCount}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Sort by:</span>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortType)}
                  className="cursor-pointer rounded-md border border-[#f85606]/30 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#f85606] focus:ring-2 focus:ring-[#f85606]/20"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {selectedCategories.map((category) => (
                  <button
                    key={category}
                    onClick={() => handleCategoryChange(category)}
                    className="flex items-center gap-1 rounded-full bg-[#f85606]/10 px-3 py-1 text-xs font-semibold text-[#f85606] transition hover:bg-[#f85606] hover:text-white"
                  >
                    {category}
                    <X size={12} />
                  </button>
                ))}

                {maxPrice < highestPrice && (
                  <button
                    onClick={() => setMaxPrice(highestPrice)}
                    className="flex items-center gap-1 rounded-full bg-[#f85606]/10 px-3 py-1 text-xs font-semibold text-[#f85606] transition hover:bg-[#f85606] hover:text-white"
                  >
                    ৳{maxPrice} পর্যন্ত
                    <X size={12} />
                  </button>
                )}

                <button
                  onClick={handleReset}
                  className="text-xs font-medium text-gray-500 underline transition hover:text-[#f85606]"
                >
                  সব মুছুন
                </button>
              </div>
            )}

            {/* Heading */}
            <div className="py-8 text-center">
              <h1 className="text-3xl font-extrabold text-[#1f1f1f] md:text-4xl">
                Our Latest <span className="text-[#f85606]">Products</span>
              </h1>
              <div className="mx-auto mt-3 h-[3px] w-14 rounded-full bg-gradient-to-r from-[#f85606] to-[#ff9a3c]" />
            </div>

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCart products={product} key={product.id} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-xl border border-dashed border-[#f85606]/30 bg-white py-14 text-center">
                <PackageSearch size={44} className="text-[#f85606]/50" />
                <p className="mt-3 font-semibold text-gray-700">
                  কোনো প্রোডাক্ট পাওয়া যায়নি!
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  ফিল্টার বদলে আবার চেষ্টা করুন।
                </p>
                <button
                  onClick={handleReset}
                  className="mt-4 rounded-full bg-[#f85606] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#d94804]"
                >
                  ফিল্টার রিসেট করুন
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Floating Cart */}
      <Link
        href="/cart"
        aria-label={`Cart with ${cartCount} items`}
        className="fixed right-0 top-32 z-50 flex flex-col items-center rounded-l-xl bg-gradient-to-b from-[#f85606] to-[#ff8a2b] px-3 py-3 text-white shadow-lg shadow-[#f85606]/30 transition hover:pr-5"
      >
        <ShoppingBag size={20} />

        <span className="mt-1 block text-xs font-bold">
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      </Link>
    </div>
  );
}