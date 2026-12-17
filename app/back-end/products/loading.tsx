export default function ProductLoading() {
    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="mx-auto max-w-7xl space-y-6">

                {/* Header */}
                <div className="space-y-2">
                    <div className="h-7 w-48 animate-pulse rounded-md bg-slate-200" />
                    <div className="h-4 w-72 animate-pulse rounded-md bg-slate-200" />
                </div>

                {/* Stats Skeleton */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="rounded-xl border bg-white p-5 shadow-sm"
                        >
                            <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
                            <div className="mt-4 h-8 w-16 animate-pulse rounded bg-slate-200" />
                        </div>
                    ))}
                </div>

                {/* Table Card */}
                <div className="overflow-hidden rounded-xl border bg-white shadow-sm">

                    {/* Table Header */}
                    <div className="flex items-center justify-between border-b p-5">
                        <div className="h-5 w-36 animate-pulse rounded bg-slate-200" />

                        <div className="flex items-center gap-2">
                            <div className="h-8 w-20 animate-pulse rounded-md bg-slate-200" />
                            <div className="h-8 w-20 animate-pulse rounded-md bg-slate-200" />
                        </div>
                    </div>

                    {/* Loading Indicator */}
                    <div className="flex flex-col items-center justify-center gap-3 py-8">
                        <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

                        <p className="text-sm font-medium text-slate-500">
                            Loading products...
                        </p>

                        <p className="text-xs text-slate-400">
                            Please wait while we fetch your data.
                        </p>
                    </div>

                    {/* Table Skeleton */}
                    <div className="overflow-x-auto">
                        <div className="min-w-[700px]">

                            {/* Column Heading */}
                            <div className="grid grid-cols-6 gap-4 border-y bg-slate-50 px-5 py-4">
                                {["SL", "Product", "Price", "Gallery", "Featured", "Action"].map((item) => (
                                    <div
                                        key={item}
                                        className="h-4 w-16 animate-pulse rounded bg-slate-200"
                                    />
                                ))}
                            </div>

                            {/* Rows */}
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="grid grid-cols-6 items-center gap-4 border-b px-5 py-5"
                                >
                                    <div className="h-4 w-6 animate-pulse rounded bg-slate-200" />

                                    <div className="flex items-center gap-3">
                                        <div className="h-14 w-14 animate-pulse rounded-lg bg-slate-200" />

                                        <div className="space-y-2">
                                            <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
                                            <div className="h-3 w-16 animate-pulse rounded bg-slate-100" />
                                        </div>
                                    </div>

                                    <div className="h-6 w-20 animate-pulse rounded bg-slate-100" />

                                    <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" />

                                    <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />

                                    <div className="flex gap-2">
                                        <div className="h-8 w-14 animate-pulse rounded bg-slate-200" />
                                        <div className="h-8 w-14 animate-pulse rounded bg-slate-200" />
                                    </div>
                                </div>
                            ))}

                        </div>
                    </div>

                    {/* Pagination Skeleton */}
                    <div className="flex justify-between border-t p-5">
                        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
                        <div className="h-8 w-32 animate-pulse rounded bg-slate-200" />
                    </div>

                </div>
            </div>
        </div>
    );
}