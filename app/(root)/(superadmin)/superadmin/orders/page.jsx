'use client'
import BreadCrumb from "@/components/Application/Admin/BreadCrumb"
import DatatableWrapper from "@/components/Application/Admin/DatatableWrapper"
import ViewAction from "@/components/Application/Admin/ViewAction"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { DT_ORDER_COLUMN } from "@/lib/column"
import { columnConfig } from "@/lib/helperFunction"
import { SUPERADMIN_DASHBOARD, SUPERADMIN_ORDER_DETAILS } from "@/routes/SuperAdminRoute"
import { ADMIN_ORDER_DETAILS } from "@/routes/AdminPanelRoute"
import { useCallback, useMemo } from "react"

const breadcrumbData = [
    { href: SUPERADMIN_DASHBOARD, label: 'Home' },
    { href: '', label: 'Orders' },
]

const SuperAdminOrdersPage = () => {
    const columns = useMemo(() => columnConfig(DT_ORDER_COLUMN), [])

    const action = useCallback((row) => [
        <ViewAction key="view" href={ADMIN_ORDER_DETAILS(row.original.order_id)} />
    ], [])

    return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <Card className="py-0 rounded shadow-sm gap-0">
                <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
                    <h4 className="text-xl font-semibold">All Orders</h4>
                </CardHeader>
                <CardContent className="px-0 pt-0">
                    <DatatableWrapper
                        queryKey="superadmin-orders"
                        fetchUrl="/api/orders"
                        initialPageSize={10}
                        columnsConfig={columns}
                        exportEndpoint="/api/orders/export"
                        createAction={action}
                    />
                </CardContent>
            </Card>
        </div>
    )
}

export default SuperAdminOrdersPage
