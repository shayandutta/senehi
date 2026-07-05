'use client'
import { login } from '@/store/reducer/authReducer'
import { USER_DASHBOARD } from '@/routes/WebsiteRoute'
import { ADMIN_DASHBOARD } from '@/routes/AdminPanelRoute'
import { VENDOR_DASHBOARD } from '@/routes/VendorPanelRoute'
import { SUPERADMIN_DASHBOARD } from '@/routes/SuperAdminRoute'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'

function getDashboardByRole(role) {
    if (role === 'superadmin') return SUPERADMIN_DASHBOARD
    if (role === 'vendor') return VENDOR_DASHBOARD
    if (role === 'admin') return ADMIN_DASHBOARD
    return USER_DASHBOARD
}

const GoogleSyncPage = () => {
    const dispatch = useDispatch()
    const router = useRouter()
    const searchParams = useSearchParams()

    useEffect(() => {
        try {
            const encoded = searchParams.get('user')
            if (!encoded) {
                router.replace(USER_DASHBOARD)
                return
            }
            const userData = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'))
            dispatch(login(userData))
            router.replace(getDashboardByRole(userData.role))
        } catch {
            router.replace(USER_DASHBOARD)
        }
    }, [])

    return (
        <div className="flex items-center justify-center min-h-screen">
            <p className="text-muted-foreground text-sm">Signing you in...</p>
        </div>
    )
}

export default GoogleSyncPage
