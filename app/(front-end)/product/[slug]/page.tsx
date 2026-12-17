import ProductImageSlider from "@/components/fron-end/pages/singel-product/slick-slider";
import Productdetels from "@/components/fron-end/pages/singel-product/product-detels";
import { getSingleProductBySlug } from "@/utils/db/getProducts";

export default async function ProductDitels({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data, error } = await getSingleProductBySlug(slug);

  if (error) {
    return (
      <div className="container mx-auto px-4 py-10">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-600">
          {error.message ?? "Something Error"}
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container mx-auto px-4 py-10">
        <div className="rounded-xl border p-6 text-center text-gray-500">
          No Product Found
        </div>
      </div>
    );
  }

  const { product_images, ...rest } = data;

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 lg:py-14">

        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2 lg:gap-12">

          {/* Product Gallery */}
          <section className="flex w-full min-w-0 rounded-2xl bg-white p-3 shadow-sm sm:p-5">
            <div className="w-full">
              <ProductImageSlider
                images={product_images ?? []}
                fallbackImage={data.image}
              />
            </div>
          </section>

          {/* Product Information */}
          <section className="flex w-full min-w-0 rounded-2xl bg-white shadow-sm">
            <div className="flex w-full flex-col">
              <Productdetels product={rest} />
            </div>
          </section>

        </div>

      </div>
    </main>
  );
}