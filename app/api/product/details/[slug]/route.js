import { catchError, response } from "@/lib/helperFunction"
import { getProductDetails } from "@/lib/getProductDetails"

export async function GET(request, { params }) {
    try {
        const { slug } = await params
        const searchParams = request.nextUrl.searchParams

        const data = await getProductDetails(slug, {
            color: searchParams.get('color'),
            size: searchParams.get('size'),
        })

        if (!data) return response(false, 404, 'Product not found.')

        return response(true, 200, 'Product data found.', data)
    } catch (error) {
        return catchError(error)
    }
}
