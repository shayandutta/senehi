import axios from 'axios'
import StorePageClient from './StorePageClient'

const StorePage = async ({ params }) => {
    const { slug } = await params

    try {
        const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_BASE_URL}/store/${slug}`)
        if (!data.success) {
            return (
                <div className="flex justify-center items-center py-20 min-h-[400px]">
                    <h1 className="text-3xl font-semibold text-gray-400">Store not found.</h1>
                </div>
            )
        }
        return <StorePageClient initialData={data.data} slug={slug} />
    } catch {
        return (
            <div className="flex justify-center items-center py-20 min-h-[400px]">
                <h1 className="text-3xl font-semibold text-gray-400">Store not found.</h1>
            </div>
        )
    }
}

export default StorePage
