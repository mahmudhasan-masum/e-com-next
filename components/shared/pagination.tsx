"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    totalItems?: number;
    startItem?: number;
    endItem?: number;
    pageNumbers: (number | "...")[];
    onPageChange: (page: number) => void;
}

export default function Pagination({
    currentPage,
    totalPages,
    totalItems,
    startItem,
    endItem,
    pageNumbers,
    onPageChange,
}: PaginationProps) {

    if (totalPages <= 1) return null;

    return (
        <div className="flex flex-wrap items-center justify-between gap-4">

            {totalItems !== undefined && (
                <p className="text-sm text-muted-foreground">
                    Showing {startItem} - {endItem} of {totalItems}
                </p>
            )}

            <div className="flex flex-wrap items-center gap-1">

                <Button
                    size="sm"
                    variant="outline"
                    disabled={currentPage === 1}
                    onClick={() => onPageChange(currentPage - 1)}
                >
                    <ChevronLeft />
                </Button>

                {pageNumbers.map((page, index) =>

                    page === "..." ? (

                        <span
                            key={`ellipsis-${index}`}
                            className="px-2 text-muted-foreground"
                        >
                            ...
                        </span>

                    ) : (

                        <Button
                            key={page}
                            size="sm"
                            variant={
                                currentPage === page
                                    ? "default"
                                    : "outline"
                            }
                            disabled={currentPage === page}
                            onClick={() => onPageChange(page)}
                        >
                            {page}
                        </Button>

                    )

                )}

                <Button
                    size="sm"
                    variant="outline"
                    disabled={currentPage === totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                >
                    <ChevronRight />
                </Button>

            </div>
        </div>
    );
}