import { Button } from "@/components/ui/button";
import { ProductType } from "@/type/product";
import { productDiscount } from "@/utils/product-dicount";
import { productPrice } from "@/utils/product-price-range";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function ProductCart({
  products,
}: {
  products: ProductType;
}) {
  const href = `/product/${products.slug}`;
  const discountType =
    products.discount_type === "percent" ? "percent" : "fixed";

  return (
    <div className="group flex h-full flex-col rounded-[28px] bg-white p-2 ring-1 ring-stone-200 transition-all duration-500 hover:shadow-[0_25px_60px_-25px_rgba(0,0,0,.35)] hover:ring-stone-300">
      <div className="relative aspect-[3/4] overflow-hidden rounded-[22px] bg-stone-100">
        <Link href={href} aria-label={products.title} className="absolute inset-0">
          <Image
            src={products.image}
            alt={products.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover object-top transition-transform duration-1000 ease-out group-hover:scale-105 motion-reduce:transform-none"
          />
        </Link>

        {products.discount > 0 && (
          <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-red-600 shadow-sm backdrop-blur">
            {productDiscount(products.discount, discountType)} OFF
          </span>
        )}

        <div className="absolute inset-x-3 bottom-3 transition-all duration-500 md:translate-y-4 md:opacity-0 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100 [@media(hover:none)]:!translate-y-0 [@media(hover:none)]:!opacity-100">
          <Button
            nativeButton={false}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-stone-950/90 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-[#f85606]"
            render={
              <Link href={href}>
                <ShoppingBag size={17} />
                Order Now
              </Link>
            }
          />
        </div>
      </div>

      <Link href={href} className="flex flex-1 flex-col px-3 pb-3 pt-4">
        <span className="text-[10px] font-semibold uppercase tracking-[3px] text-stone-400">
          Signature Collection
        </span>

        <h4 className="mt-1.5 line-clamp-2 font-serif text-lg leading-snug text-stone-900">
          {products.title}
        </h4>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-xl font-bold text-stone-950">
            ৳{productPrice(products.product_prices ?? [])}
          </span>

          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-stone-900 transition-all duration-500 group-hover:rotate-45 group-hover:border-[#f85606] group-hover:bg-[#f85606] group-hover:text-white">
            <ArrowUpRight size={19} />
          </span>
        </div>
      </Link>
    </div>
  );
}