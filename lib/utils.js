import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"
import { USER_DASHBOARD } from "@/routes/WebsiteRoute"
import { ADMIN_DASHBOARD } from "@/routes/AdminPanelRoute"
import { VENDOR_DASHBOARD } from "@/routes/VendorPanelRoute"
import { SUPERADMIN_DASHBOARD } from "@/routes/SuperAdminRoute"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function getDashboardByRole(role) {
  if (role === 'superadmin') return SUPERADMIN_DASHBOARD
  if (role === 'vendor') return VENDOR_DASHBOARD
  if (role === 'admin') return ADMIN_DASHBOARD
  return USER_DASHBOARD
}

export const sizes = [
  { label: 'S', value: 'S' },
  { label: 'M', value: 'M' },
  { label: 'L', value: 'L' },
  { label: 'XL', value: 'XL' },
  { label: '2XL', value: '2XL' }
];


export const sortings = [
  { label: 'Default Sorting', value: 'default_sorting' },
  { label: 'Ascending Order', value: 'asc' },
  { label: 'Descending Order', value: 'desc' },
  { label: 'Price: Low To High', value: 'price_low_high' },
  { label: 'Price: High To Low', value: 'price_high_low' },
]

export const orderStatus = ['awaiting_payment', 'pending', 'processing', 'shipped', 'delivered', 'cancelled', 'unverified']