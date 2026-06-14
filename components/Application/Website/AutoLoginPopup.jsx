'use client'
import { useEffect } from 'react'
import { useSelector } from 'react-redux'

const POPUP_KEY = 'login_popup_seen'

const AutoLoginPopup = () => {
    const auth = useSelector(store => store.authStore.auth)

    useEffect(() => {
        if (auth) return
        if (typeof window === 'undefined') return
        if (localStorage.getItem(POPUP_KEY)) return

        const timer = setTimeout(() => {
            localStorage.setItem(POPUP_KEY, '1')
            window.dispatchEvent(new CustomEvent('openLoginModal'))
        }, 10000)

        return () => clearTimeout(timer)
    }, [auth])

    useEffect(() => {
        if (auth) localStorage.setItem(POPUP_KEY, '1')
    }, [auth])

    return null
}

export default AutoLoginPopup
