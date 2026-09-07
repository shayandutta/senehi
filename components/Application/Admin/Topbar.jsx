'use client'
import React from 'react'
import ThemeSwitch from './ThemeSwitch'
import UserDropdown from './UserDropdown'
import { Button } from '@/components/ui/button'
import { RiMenu4Fill } from "react-icons/ri";
import { useSidebar } from '@/components/ui/sidebar';
import AdminSearch from './AdminSearch'
import Image from 'next/image'
import Link from 'next/link'
import { useSelector } from 'react-redux'
import { ADMIN_DASHBOARD } from '@/routes/AdminPanelRoute'
import { SUPERADMIN_DASHBOARD } from '@/routes/SuperAdminRoute'
import AdminMobileSearch from './AdminMobileSearch'
const Topbar = () => {
    const { toggleSidebar } = useSidebar()
    const role = useSelector(s => s.authStore.auth?.role)

    return (
        <div className='fixed border h-14 w-full top-0 left-0 z-30 md:ps-72 md:pe-8 px-5 flex justify-between items-center bg-white dark:bg-card'>

            <div className='flex items-center md:hidden'>
                <Link href={role === 'superadmin' ? SUPERADMIN_DASHBOARD : ADMIN_DASHBOARD}>
                    <Image src='/assets/senehi/main%20logo.png' height={50} width={160} className="h-[50px] w-auto" alt="Senehi" />
                </Link>
            </div>
            <div className='md:block hidden'>
                <AdminSearch />
            </div>


            <div className='flex items-center gap-2'>
                <AdminMobileSearch />
                <ThemeSwitch />
                <UserDropdown />
                <Button onClick={toggleSidebar} type="button" size="icon" className="ms-2 md:hidden">
                    <RiMenu4Fill />
                </Button>
            </div>

        </div>
    )
}

export default Topbar