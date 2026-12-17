
"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

import { ProductType } from "@/type/product";
import { productPrice } from "@/type/product-price";

import Pagination from "@/components/shared/pagination";
import { usePagination } from "@/Hooks/use-pagination";
import Link from "next/link";

const db = createClient();

const ITEMS_PER_PAGE = 3;

export default function Productindex() {

    const [product, setProduct] = useState<ProductType[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Delete Loading State
    const [deletingId, setDeletingId] = useState<string | number | null>(null);

    // Pagination Hook
    const pagination = usePagination({
        totalItems: total,
        pageSize: ITEMS_PER_PAGE,
    });

    const {
        from,
        to,
        currentPage,
        totalPages,
        totalItems,
        startItem,
        endItem,
        pageNumbers,
        setPage,
    } = pagination;


    // Fetch Products
    useEffect(() => {

        let cancelled = false;

        const getdata = async () => {

            setLoading(true);
            setError(null);

            try {

                const { data, error, count } = await db
                    .from("products")
                    .select(`
                        *,
                        product_images(*),
                        product_prices(*)
                    `, { count: "exact" })
                    .order("id", { ascending: true })
                    .range(from, to);

                if (cancelled) return;

                if (error) {
                    throw error;
                }

                const totalCount = count ?? 0;

                // Invalid Page Handle
                const pages = Math.ceil(totalCount / ITEMS_PER_PAGE);

                if (currentPage > Math.max(pages, 1)) {
                    setPage(Math.max(pages, 1));
                    return;
                }

                setProduct((data ?? []) as ProductType[]);
                setTotal(totalCount);

            } catch (err) {

                if (cancelled) return;

                console.log("Product Fetch Error:", err);

                setError("Failed to load products.");
                setProduct([]);

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }

            }
        };

        getdata();

        return () => {
            cancelled = true;
        };

    }, [from, to, currentPage, setPage]);


    // Delete Product
   // Delete Product
const handleDelete = async (id: string | number) => {

    const confirmDelete = window.confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {

        setDeletingId(id);

        // 1. Send Request To Delete API
        const response = await fetch(
            `/api/product?id=${id}`,
            {
                method: "DELETE",
            }
        );

        // 2. Get API Response
        const result = await response.json();

        // 3. Check Response
        if (!response.ok || !result.status) {
            throw new Error(
                result.message || "Product deletion failed"
            );
        }

        // 4. Remove Product From UI
        setProduct((prev) =>
            prev.filter(
                (item) => String(item.id) !== String(id)
            )
        );

        // 5. Update Total Products
        setTotal((prev) => Math.max(0, prev - 1));

        // 6. Last Product Delete Handle
        if (product.length === 1 && currentPage > 1) {
            setPage(currentPage - 1);
        }

        alert("Product deleted successfully!");

    } catch (err) {

        console.log("Product Delete Error:", err);

        alert(
            err instanceof Error
                ? err.message
                : "Failed to delete product!"
        );

    } finally {

        setDeletingId(null);

    }
};


    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">

            <div className="mx-auto max-w-7xl space-y-6">

                {/* Stats */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                    <div className="rounded-xl border bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Total Products
                        </p>

                        <h2 className="mt-2 text-2xl font-bold text-slate-800">
                            {total}
                        </h2>
                    </div>

                    <div className="rounded-xl border bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Current Page
                        </p>

                        <h2 className="mt-2 text-2xl font-bold text-blue-600">
                            {currentPage}
                        </h2>
                    </div>

                    <div className="rounded-xl border bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Products Per Page
                        </p>

                        <h2 className="mt-2 text-2xl font-bold text-slate-800">
                            {ITEMS_PER_PAGE}
                        </h2>
                    </div>

                </div>


                {/* Table Card */}
                <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

                    <div className="overflow-x-auto">

                        <Table>

                            <TableHeader className="bg-slate-50">

                                <TableRow>

                                    <TableHead className="w-16">
                                        SL
                                    </TableHead>

                                    <TableHead>
                                        Product
                                    </TableHead>

                                    <TableHead>
                                        Size & Price
                                    </TableHead>

                                    <TableHead>
                                        Gallery
                                    </TableHead>

                                    <TableHead>
                                        Featured
                                    </TableHead>

                                    <TableHead className="text-right">
                                        Action
                                    </TableHead>

                                </TableRow>

                            </TableHeader>


                            <TableBody>

                                {loading ? (

                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="h-32 text-center"
                                        >
                                            Loading products...
                                        </TableCell>
                                    </TableRow>

                                ) : error ? (

                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="h-32 text-center text-red-500"
                                        >
                                            {error}
                                        </TableCell>
                                    </TableRow>

                                ) : product.length === 0 ? (

                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="h-32 text-center text-slate-400"
                                        >
                                            No products found.
                                        </TableCell>
                                    </TableRow>

                                ) : (

                                    product.map((item, index) => (

                                        <TableRow
                                            key={item.id}
                                            className="transition-colors hover:bg-slate-50"
                                        >

                                            {/* Serial */}
                                            <TableCell className="font-semibold text-slate-500">
                                                {from + index + 1}
                                            </TableCell>


                                            {/* Product */}
                                            <TableCell>

                                                <div className="flex min-w-[200px] items-center gap-3">

                                                    <div className="relative h-14 w-14 overflow-hidden rounded-lg border bg-slate-100">

                                                        <Image
                                                            src={item.image}
                                                            alt={item.title}
                                                            fill
                                                            className="object-cover"
                                                        />

                                                    </div>

                                                    <div>

                                                        <p className="font-semibold text-slate-800">
                                                            {item.title}
                                                        </p>

                                                        <p className="text-xs text-slate-400">
                                                            ID: {item.id}
                                                        </p>

                                                    </div>

                                                </div>

                                            </TableCell>


                                            {/* Price & Size */}
                                            <TableCell>

                                                <div className="flex max-w-[200px] flex-wrap gap-2">

                                                    {item.product_prices?.map(
                                                        ({ price, size, id }: productPrice) => (

                                                            <span
                                                                key={id}
                                                                className="rounded-md border border-blue-100 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700"
                                                            >
                                                                {size} - ৳{price}
                                                            </span>

                                                        )
                                                    )}

                                                </div>

                                            </TableCell>


                                            {/* Gallery */}
                                            <TableCell>

                                                <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                                                    {item.product_images?.length ?? 0} Images
                                                </span>

                                            </TableCell>


                                            {/* Featured */}
                                            <TableCell>

                                                {item.featured ? (

                                                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                                        Featured
                                                    </span>

                                                ) : (

                                                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                                                        Not Featured
                                                    </span>

                                                )}

                                            </TableCell>


                                            {/* Actions */}
                                            <TableCell>

                                                <div className="flex justify-end gap-2">

                                                    <Button nativeButton={false} render={
                                                        <Link href={`/back-end/products/edit/${item.id}`}>
                                                            Edit
                                                        </Link>
                                                    }
                                                        size="sm"
                                                        variant="outline"
                                                        className="border-blue-200 text-blue-600 hover:bg-blue-50"
                                                    >
                                                    
                                                    </Button>

                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        disabled={deletingId === item.id}
                                                        onClick={() => handleDelete(item.id)}
                                                        className="border-red-200 text-red-600 hover:bg-red-50"
                                                    >
                                                        {deletingId === item.id
                                                            ? "Deleting..."
                                                            : "Delete"}
                                                    </Button>

                                                </div>

                                            </TableCell>

                                        </TableRow>

                                    ))

                                )}

                            </TableBody>

                        </Table>

                    </div>


                    {/* Pagination */}
                    {!loading && !error && (

                        <div className="border-t p-5">

                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                totalItems={totalItems}
                                startItem={startItem}
                                endItem={endItem}
                                pageNumbers={pageNumbers}
                                onPageChange={setPage}
                            />

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}