'use client'
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import BreadCrumb from "@/components/Application/Admin/BreadCrumb"
import { SUPERADMIN_DASHBOARD } from "@/routes/SuperAdminRoute"
import { LuSettings } from "react-icons/lu"

const breadcrumbData = [
    { href: SUPERADMIN_DASHBOARD, label: 'Home' },
    { href: '', label: 'Settings' },
]

const SuperAdminSettingsPage = () => {
    return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <Card className="py-0 rounded shadow-sm">
                <CardHeader className="pt-3 px-5 border-b [.border-b]:pb-3">
                    <h4 className="text-xl font-semibold">Platform Settings</h4>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
                    <LuSettings size={40} className="opacity-30" />
                    <p className="text-sm">Platform settings coming soon.</p>
                </CardContent>
            </Card>
        </div>
    )
}

export default SuperAdminSettingsPage
