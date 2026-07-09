import { AiOutlineDashboard } from "react-icons/ai"
import { BiCategory } from "react-icons/bi"
import { IoShirtOutline } from "react-icons/io5"
import { MdOutlineShoppingBag } from "react-icons/md"
import { LuUserRound, LuStore } from "react-icons/lu"
import { RiCoupon2Line } from "react-icons/ri"
import { MdOutlineAccountBalance } from "react-icons/md"
import { IoSettingsOutline } from "react-icons/io5"
import { MdOutlinePassword } from "react-icons/md"
import { BsImages } from "react-icons/bs"
import {
    SUPERADMIN_DASHBOARD,
    SUPERADMIN_VENDORS,
    SUPERADMIN_PRODUCTS,
    SUPERADMIN_ORDERS,
    SUPERADMIN_CUSTOMERS,
    SUPERADMIN_CATEGORIES,
    SUPERADMIN_CATEGORY_ADD,
    SUPERADMIN_COUPONS,
    SUPERADMIN_COUPON_ADD,
    SUPERADMIN_PAYOUTS,
    SUPERADMIN_SETTINGS,
    SUPERADMIN_OTP_LOOKUP,
    SUPERADMIN_BANNER,
} from "@/routes/SuperAdminRoute"

export const superAdminSidebarMenu = [
    {
        title: "Dashboard",
        url: SUPERADMIN_DASHBOARD,
        icon: AiOutlineDashboard
    },
    {
        title: "Vendors",
        url: SUPERADMIN_VENDORS,
        icon: LuStore
    },
    {
        title: "Categories",
        url: "#",
        icon: BiCategory,
        submenu: [
            { title: "Add Category", url: SUPERADMIN_CATEGORY_ADD },
            { title: "All Categories", url: SUPERADMIN_CATEGORIES },
        ]
    },
    {
        title: "Products",
        url: SUPERADMIN_PRODUCTS,
        icon: IoShirtOutline
    },
    {
        title: "Coupons",
        url: "#",
        icon: RiCoupon2Line,
        submenu: [
            { title: "Add Coupon", url: SUPERADMIN_COUPON_ADD },
            { title: "All Coupons", url: SUPERADMIN_COUPONS },
        ]
    },
    {
        title: "Orders",
        url: SUPERADMIN_ORDERS,
        icon: MdOutlineShoppingBag
    },
    {
        title: "Customers",
        url: SUPERADMIN_CUSTOMERS,
        icon: LuUserRound
    },
    {
        title: "Payouts",
        url: SUPERADMIN_PAYOUTS,
        icon: MdOutlineAccountBalance
    },
    {
        title: "OTP Lookup",
        url: SUPERADMIN_OTP_LOOKUP,
        icon: MdOutlinePassword
    },
    {
        title: "Banners",
        url: SUPERADMIN_BANNER,
        icon: BsImages
    },
    {
        title: "Settings",
        url: SUPERADMIN_SETTINGS,
        icon: IoSettingsOutline
    },
]
