'use client'
import React, { useEffect } from 'react'
import UserPanelNavigation from './UserPanelNavigation'
import { useDispatch, useSelector } from 'react-redux'
import { useRouter } from 'next/navigation'
import { logout } from '@/store/reducer/authReducer'
import axios from 'axios'

const UserPanelLayout = ({ children }) => {
    const auth = useSelector(store => store.authStore.auth)
    const dispatch = useDispatch()
    const router = useRouter()

    useEffect(() => {
        axios.get('/api/profile/get').then(res => {
            if (!res.data.success) {
                dispatch(logout())
                router.replace('/auth/login')
            }
        }).catch(() => {
            dispatch(logout())
            router.replace('/auth/login')
        })
    }, [])

    useEffect(() => {
        if (!auth) router.replace('/auth/login')
    }, [auth])

    if (!auth) return null

    return (
        <div className='min-h-screen bg-[#fdf8f5]'>
            <div className='lg:px-32 px-4 py-10'>
                <div className='flex flex-col lg:flex-row gap-6'>
                    <div className='lg:w-64 w-full shrink-0'>
                        <div className='sticky top-24'>
                            <UserPanelNavigation />
                        </div>
                    </div>
                    <div className='flex-1 min-w-0'>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UserPanelLayout
