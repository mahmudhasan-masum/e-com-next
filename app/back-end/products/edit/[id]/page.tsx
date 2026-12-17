
import EditProductForm from "@/components/back-end/product/Edit/edit-product";
import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";

interface EditPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function Edit({ params }: EditPageProps) {
  // 1. URL থেকে ID নেওয়া
  const { id } = await params;

  // 2. Supabase Client তৈরি
  const db = await createClient();

  // 3. Database থেকে Product আনা
  const { data, error } = await db
    .from("products")
    .select(`
            *,
            product_prices(*),
            product_images(*)
        `)
    .eq("id", Number(id))
    .maybeSingle();

  // 4. Error Check
  if (error) {
    return (
      <div className="border border-red-300 p-6 text-center text-red-500">
        Something went wrong: {error.message}
      </div>
    );
  }

  // 5. Product না পাওয়া গেলে
  if (!data) {
    notFound();
  }

  // 6. Edit Form
  return (
    <div>
      <EditProductForm product={data} />
    </div>
  );
}
