'use client'
import { useEffect } from 'react'
import { useSelector } from 'react-redux'

const POPUP_KEY = 'login_popup_dismissed'

const AutoLoginPopup = () => {
    const auth = useSelector(store => store.authStore.auth)

    useEffect(() => {
        if (auth) return
        if (typeof window === 'undefined') return
        if (localStorage.getItem(POPUP_KEY)) return

        const timer = setTimeout(() => {
            // do NOT set flag here — only set on X-close or login
            window.dispatchEvent(new CustomEvent('openLoginModal', {
                detail: { source: 'auto' }
            }))
        }, 10000)

        return () => clearTimeout(timer)
    }, [auth])

    // When user logs in, mark dismissed so popup never shows again
    useEffect(() => {
        if (auth) localStorage.setItem(POPUP_KEY, '1')
    }, [auth])

    return null
}

export default AutoLoginPopup
