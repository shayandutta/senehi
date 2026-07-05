'use client'
import BreadCrumb from "@/components/Application/Admin/BreadCrumb"
import DatatableWrapper from "@/components/Application/Admin/DatatableWrapper"
import ViewAction from "@/components/Application/Admin/ViewAction"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { DT_PRODUCT_COLUMN } from "@/lib/column"
import { columnConfig } from "@/lib/helperFunction"
import { SUPERADMIN_DASHBOARD } from "@/routes/SuperAdminRoute"
import { ADMIN_PRODUCT_EDIT } from "@/routes/AdminPanelRoute"
import { useCallback, useMemo } from "react"

const breadcrumbData = [
    { href: SUPERADMIN_DASHBOARD, label: 'Home' },
    { href: '', label: 'Products' },
]

const SuperAdminProductsPage = () => {
    const columns = useMemo(() => columnConfig(DT_PRODUCT_COLUMN), [])

    const action = useCallback((row) => [
        <ViewAction key="view" href={ADMIN_PRODUCT_EDIT(row.original._id)} />
    ], [])

    return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <Card className="py-0 rounded shadow-sm gap-0">
                <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
                    <h4 className="text-xl font-semibold">All Products</h4>
                </CardHeader>
                <CardContent className="px-0 pt-0">
                    <DatatableWrapper
                        queryKey="superadmin-products"
                        fetchUrl="/api/product"
                        initialPageSize={10}
                        columnsConfig={columns}
                        exportEndpoint="/api/product/export"
                        createAction={action}
                    />
                </CardContent>
            </Card>
        </div>
    )
}

export default SuperAdminProductsPage
