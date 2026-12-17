import { connection } from "next/server";

import Latestproduct from "@/components/fron-end/pages/home/latest-product";
import { getProductsWithRange } from "@/utils/db/getProducts";
import PanjabiHero from "@/components/layout/front-end/hero";
import Footer from "@/components/layout/front-end/footer";

export default async function Home() {

  // Dynamic Rendering
  await connection();

  // Supabase theke product fetch
  const { data, error } = await getProductsWithRange(0, 12);

  if (error) {
    return (
      <div className="p-6 border text-center">
        {error.message ?? "Something Error"}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="p-6 border text-center">
        No Product Found
      </div>
    );
  }

  return (
    <>
      <PanjabiHero />
      <Latestproduct products={data} />
      <Footer />
    </>
  );
}