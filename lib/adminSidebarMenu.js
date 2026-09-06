import { AiOutlineDashboard } from "react-icons/ai";
import { BiCategory } from "react-icons/bi";
import { IoShirtOutline } from "react-icons/io5";
import { MdOutlineShoppingBag } from "react-icons/md";
import { LuUserRound, LuStore, LuWallet } from "react-icons/lu";
import { IoMdStarOutline } from "react-icons/io";
import { MdOutlinePermMedia } from "react-icons/md";
import { RiCoupon2Line } from "react-icons/ri";
import { ADMIN_CATEGORY_ADD, ADMIN_CATEGORY_SHOW, ADMIN_COUPON_ADD, ADMIN_COUPON_SHOW, ADMIN_CUSTOMERS_SHOW, ADMIN_DASHBOARD, ADMIN_MEDIA_SHOW, ADMIN_ORDER_SHOW, ADMIN_PRODUCT_ADD, ADMIN_PRODUCT_SHOW, ADMIN_PRODUCT_VARIANT_ADD, ADMIN_PRODUCT_VARIANT_SHOW, ADMIN_REVIEW_SHOW } from "@/routes/AdminPanelRoute";
import { VENDOR_STORE_PROFILE, VENDOR_EARNINGS } from "@/routes/VendorPanelRoute";

const BOTH = ['vendor', 'superadmin']
const VENDOR = ['vendor']
const SUPERADMIN = ['superadmin']

export const adminAppSidebarMenu = [
    {
        title: "Dashboard",
        url: ADMIN_DASHBOARD,
        icon: AiOutlineDashboard,
        roles: BOTH,
    },
    {
        title: "Category",
        url: "#",
        icon: BiCategory,
        roles: BOTH,
        submenu: [
            // only the platform owner curates the global category list
            { title: "Add Category", url: ADMIN_CATEGORY_ADD, roles: SUPERADMIN },
            { title: "All Category", url: ADMIN_CATEGORY_SHOW, roles: BOTH },
        ]
    },
    {
        title: "Products",
        url: "#",
        icon: IoShirtOutline,
        roles: BOTH,
        submenu: [
            // only vendors post inventory
            { title: "Add Product", url: ADMIN_PRODUCT_ADD, roles: VENDOR },
            { title: "Add Variant", url: ADMIN_PRODUCT_VARIANT_ADD, roles: VENDOR },
            { title: "All Products", url: ADMIN_PRODUCT_SHOW, roles: BOTH },
            { title: "Product Variants", url: ADMIN_PRODUCT_VARIANT_SHOW, roles: BOTH },
        ]
    },
    {
        title: "Coupons",
        url: "#",
        icon: RiCoupon2Line,
        roles: SUPERADMIN,
        submenu: [
            { title: "Add Coupon", url: ADMIN_COUPON_ADD, roles: SUPERADMIN },
            { title: "All Coupons", url: ADMIN_COUPON_SHOW, roles: SUPERADMIN },
        ]
    },
    {
        title: "Orders",
        url: ADMIN_ORDER_SHOW,
        icon: MdOutlineShoppingBag,
        roles: BOTH,
    },
    {
        title: "Customers",
        url: ADMIN_CUSTOMERS_SHOW,
        icon: LuUserRound,
        roles: SUPERADMIN,
    },
    {
        title: "Rating & Review",
        url: ADMIN_REVIEW_SHOW,
        icon: IoMdStarOutline,
        roles: BOTH,
    },
    {
        title: "Media",
        url: ADMIN_MEDIA_SHOW,
        icon: MdOutlinePermMedia,
        roles: BOTH,
    },
    {
        title: "Earnings",
        url: VENDOR_EARNINGS,
        icon: LuWallet,
        roles: VENDOR,
    },
    {
        title: "My Store",
        url: VENDOR_STORE_PROFILE,
        icon: LuStore,
        roles: VENDOR,
    },
]
