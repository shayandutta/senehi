'use client'
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    useSidebar,
} from "@/components/ui/sidebar"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { LuChevronRight } from "react-icons/lu";
import { IoMdClose } from "react-icons/io";
import { adminAppSidebarMenu } from "@/lib/adminSidebarMenu"
import { superAdminSidebarMenu } from "@/lib/superadminSidebarMenu"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import Link from "next/link"
import { useSelector } from "react-redux"
import { ADMIN_DASHBOARD } from "@/routes/AdminPanelRoute"
import { SUPERADMIN_DASHBOARD } from "@/routes/SuperAdminRoute"

const allowed = (item, role) => !item.roles || item.roles.includes(role)

const AppSidebar = () => {
    const { toggleSidebar } = useSidebar()
    const role = useSelector(store => store.authStore.auth?.role)

    // superadmin gets the same menu everywhere so options never disappear
    // when navigating from /superadmin/* into a shared /admin/* page
    const visibleMenu = role === 'superadmin'
        ? superAdminSidebarMenu
        : adminAppSidebarMenu
            .filter(m => allowed(m, role))
            .map(m => m.submenu ? { ...m, submenu: m.submenu.filter(s => allowed(s, role)) } : m)
            .filter(m => !m.submenu || m.submenu.length > 0)

    return (
        <Sidebar className="z-50">
            <SidebarHeader className="border-b h-14 p-0">
                <div className="flex justify-between items-center px-4">
                    <Link href={role === 'superadmin' ? SUPERADMIN_DASHBOARD : ADMIN_DASHBOARD}>
                        <Image src='/assets/senehi/main%20logo.png' height={50} width={160} className="h-[50px] w-auto" alt="Senehi" />
                    </Link>
                    <Button onClick={toggleSidebar} type="button" size="icon" className="md:hidden">
                        <IoMdClose />
                    </Button>
                </div>
            </SidebarHeader>

            <SidebarContent className="p-3">
                <SidebarMenu>
                    {visibleMenu.map((menu, index) => (
                        <Collapsible key={index} className="group/collapsible">
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton asChild className="font-semibold px-2 py-5">
                                        <Link href={menu?.url}>
                                            <menu.icon />
                                            {menu.title}

                                            {menu.submenu && menu.submenu.length > 0 &&
                                                <LuChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                            }
                                        </Link>
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>

                                {menu.submenu && menu.submenu.length > 0
                                    &&
                                    <CollapsibleContent>
                                        <SidebarMenuSub>
                                            {menu.submenu.map((submenuItem, subMenuIndex) => (
                                                <SidebarMenuSubItem key={subMenuIndex}>
                                                    <SidebarMenuSubButton asChild className="px-2 py-5">
                                                        <Link href={submenuItem.url}>
                                                            {submenuItem.title}
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                            ))}
                                        </SidebarMenuSub>
                                    </CollapsibleContent>
                                }

                            </SidebarMenuItem>
                        </Collapsible>
                    ))}
                </SidebarMenu>
            </SidebarContent>

        </Sidebar>
    )
}

export default AppSidebar