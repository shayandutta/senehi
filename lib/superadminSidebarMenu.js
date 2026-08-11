import { AiOutlineDashboard } from "react-icons/ai"
import { MdOutlineShoppingBag } from "react-icons/md"
import { LuUserRound, LuStore } from "react-icons/lu"
import { RiCoupon2Line } from "react-icons/ri"
import { MdOutlineAccountBalance } from "react-icons/md"
import { IoSettingsOutline } from "react-icons/io5"
import { MdOutlinePassword } from "react-icons/md"
import { BsImages } from "react-icons/bs"
import { IoMdStarOutline } from "react-icons/io"
import { MdOutlinePermMedia } from "react-icons/md"
import {
    SUPERADMIN_DASHBOARD,
    SUPERADMIN_VENDORS,
    SUPERADMIN_ORDERS,
    SUPERADMIN_PAYOUTS,
    SUPERADMIN_SETTINGS,
    SUPERADMIN_OTP_LOOKUP,
    SUPERADMIN_BANNER,
} from "@/routes/SuperAdminRoute"
import {
    ADMIN_COUPON_SHOW,
    ADMIN_COUPON_ADD,
    ADMIN_CUSTOMERS_SHOW,
    ADMIN_REVIEW_SHOW,
    ADMIN_MEDIA_SHOW,
} from "@/routes/AdminPanelRoute"

// Categories, products and variants are vendor-owned — the superadmin
// reaches them through Vendors -> [vendor], not a flat global list.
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
        title: "Coupons",
        url: "#",
        icon: RiCoupon2Line,
        submenu: [
            { title: "Add Coupon", url: ADMIN_COUPON_ADD },
            { title: "All Coupons", url: ADMIN_COUPON_SHOW },
        ]
    },
    {
        title: "Orders",
        url: SUPERADMIN_ORDERS,
        icon: MdOutlineShoppingBag
    },
    {
        title: "Customers",
        url: ADMIN_CUSTOMERS_SHOW,
        icon: LuUserRound
    },
    {
        title: "Rating & Review",
        url: ADMIN_REVIEW_SHOW,
        icon: IoMdStarOutline
    },
    {
        title: "Media",
        url: ADMIN_MEDIA_SHOW,
        icon: MdOutlinePermMedia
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
