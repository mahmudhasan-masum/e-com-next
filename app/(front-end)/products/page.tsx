import { getProductsWithRange } from "@/utils/db/getProducts";
import ProductsContent from "./products-content";

export default async function ProductsPage() {
  const { data, error, count } = await getProductsWithRange(0, 20);

  if (error) {
    return <div>Product load failed!</div>;
  }

  return (
    <ProductsContent
      products={data ?? []}
      totalCount={count ?? 0}
    />
  );
}