import Container from "@/components/ui/container";
import { ProductType } from "@/type/product";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import ProductCart from "../../shared/productCart";

export default function Latestproduct({
  products,
}: {
  products: ProductType[];
}) {
  return (
    <section className="bg-gradient-to-b from-white via-stone-50 to-white py-16 sm:py-24">
      <Container>
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-16">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-[#f85606]/40" />
            <span className="text-[11px] font-semibold uppercase tracking-[4px] text-[#f85606]">
              New Arrivals
            </span>
            <span className="h-px w-10 bg-[#f85606]/40" />
          </div>

          <h2 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
            Our Latest <span className="italic text-[#f85606]">Products</span>
          </h2>

          <p className="mt-4 text-sm leading-7 text-stone-500 sm:text-base">
            Discover our newest Panjabi designs, crafted for comfort,
            elegance and everyday style.
          </p>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-7">
            {products.map((product) => (
              <ProductCart key={product.id} products={product} />
            ))}
          </div>
        ) : (
          <p className="py-16 text-center text-stone-400">
            No products available right now.
          </p>
        )}

        <div className="mt-14 flex justify-center">
          <Link
            href="/products"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-stone-950 px-8 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#f85606] hover:shadow-lg"
          >
            View All Products
            <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </Container>
    </section>
  );
}