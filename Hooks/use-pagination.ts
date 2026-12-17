"use client";

import { useCallback, useMemo } from "react";
import {
    usePathname,
    useRouter,
    useSearchParams,
} from "next/navigation";

interface PaginationProps {
    totalItems: number;
    pageSize: number;
}

export function usePagination({
    totalItems,
    pageSize,
}: PaginationProps) {

    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // URL থেকে page number বের করা
    const currentPage = Math.max(
        1,
        Number(searchParams.get("page")) || 1
    );

    // মোট কতগুলো Page হবে
    const totalPages = Math.ceil(totalItems / pageSize);

    // Supabase range
    const from = (currentPage - 1) * pageSize;
    const to = from + pageSize - 1;

    // Showing information
    const startItem = totalItems === 0 ? 0 : from + 1;
    const endItem = Math.min(to + 1, totalItems);

    // Page change function
    const setPage = useCallback(
        (page: number) => {

            const params = new URLSearchParams(
                searchParams.toString()
            );

            params.set("page", String(page));

            router.push(`${pathname}?${params.toString()}`, {
                scroll: false,
            });

        },
        [router, pathname, searchParams]
    );

    // Page numbers
    const pageNumbers = useMemo(() => {

        const pages: (number | "...")[] = [];

        if (totalPages <= 7) {

            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }

        } else {

            pages.push(1);

            if (currentPage > 3) {
                pages.push("...");
            }

            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }

            if (currentPage < totalPages - 2) {
                pages.push("...");
            }

            pages.push(totalPages);
        }

        return pages;

    }, [currentPage, totalPages]);

    return {
        from,
        to,
        currentPage,
        totalPages,
        totalItems,
        startItem,
        endItem,
        pageNumbers,
        setPage,
    };
}