export default function ProductLoading() {
    return (
        <div className="lg:px-20 px-4 py-8 animate-pulse">
            <div className="grid md:grid-cols-2 gap-10">
                {/* gallery */}
                <div className="space-y-3">
                    <div className="w-full aspect-square bg-gray-200 rounded-lg" />
                    <div className="flex gap-2">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="w-16 h-16 bg-gray-200 rounded" />
                        ))}
                    </div>
                </div>

                {/* info */}
                <div className="space-y-4">
                    <div className="h-7 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/3" />
                    <div className="h-8 bg-gray-200 rounded w-1/2" />
                    <div className="space-y-2 pt-2">
                        <div className="h-3 bg-gray-200 rounded w-full" />
                        <div className="h-3 bg-gray-200 rounded w-5/6" />
                        <div className="h-3 bg-gray-200 rounded w-2/3" />
                    </div>
                    <div className="flex gap-2 pt-2">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="h-9 w-16 bg-gray-200 rounded" />
                        ))}
                    </div>
                    <div className="flex gap-2 pt-2">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-9 w-14 bg-gray-200 rounded" />
                        ))}
                    </div>
                    <div className="h-11 bg-gray-200 rounded w-full mt-4" />
                    <div className="h-11 bg-gray-200 rounded w-full" />
                </div>
            </div>
        </div>
    )
}
