'use client'
import { login } from '@/store/reducer/authReducer'
import { ADMIN_DASHBOARD } from '@/routes/AdminPanelRoute'
import { USER_DASHBOARD } from '@/routes/WebsiteRoute'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'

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
            router.replace(userData.role === 'admin' ? ADMIN_DASHBOARD : USER_DASHBOARD)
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
