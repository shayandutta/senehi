# Multi-Vendor Transformation Plan

## Architecture
- Role `user` → customer (unchanged)
- Role `admin` → vendor (existing admin panel repurposed as vendor panel at `/admin/*`)
- Role `vendor` → new standard vendor role
- Role `superadmin` → new master admin at `/superadmin/*`

## ✅ Phase 1 — Foundation (DONE)
- `models/Vendor.model.js` — store info, status, commissionRate, bankDetails
- `models/User.model.js` — added `vendor`, `superadmin` roles + `vendorProfile` ref
- `models/Product.model.js` — added `vendor` field (ref Vendor)
- `models/Order.model.js` — added `vendor` + `platformCommission` + `vendorEarning` to products array
- `lib/authentication.js` — `isAuthenticated` now accepts string OR array of roles
- `middleware.js` — 3-tier route guards: `/superadmin/*`, `/admin/*`, `/my-account/*`
- `routes/VendorPanelRoute.js` — vendor panel routes (maps to /admin/* paths)
- `routes/SuperAdminRoute.js` — superadmin panel routes
- `app/api/vendor/register/route.js` — POST vendor registration
- `app/api/vendor/get/route.js` — GET all vendors (superadmin)
- `app/api/vendor/[id]/approve/route.js` — PATCH approve/reject/suspend
- `app/api/vendor/profile/route.js` — GET/PATCH own vendor profile
- `app/api/vendor/pending-count/route.js` — GET pending count badge
- `app/(root)/auth/register-vendor/page.jsx` — vendor registration form
- `lib/adminSidebarMenu.js` — added "My Store" link
- `lib/superadminSidebarMenu.js` — superadmin sidebar config
- `components/Application/SuperAdmin/AppSidebar.jsx` — superadmin sidebar
- `app/(root)/(superadmin)/layout.jsx` — superadmin layout
- `app/(root)/(superadmin)/superadmin/dashboard/page.jsx` — superadmin dashboard
- `app/(root)/(superadmin)/superadmin/vendors/page.jsx` — vendor management UI
- `app/(root)/(admin)/admin/store-profile/page.jsx` — vendor store profile editor
- Login page — redirects vendor→vendor panel, superadmin→superadmin panel; added "Become a Vendor" link

## ✅ Phase 2 — Vendor Data Isolation (DONE)
- All product/order/review APIs: scope queries by `vendorId` (vendor sees ONLY their data)
- Dashboard stats API: vendor-specific revenue/orders
- When vendor creates product: auto-attach `vendor: req.vendorId`
- Order save: populate `vendor` on each product line item, compute `platformCommission` and `vendorEarning`
- Vendor approval check middleware: pending vendors see holding screen, not dashboard

## 🔲 Phase 3 — Superadmin Data APIs
- `GET /api/superadmin/vendors/[id]` — single vendor detail + stats
- `GET /api/superadmin/products` — all vendors' products with vendor filter
- `GET /api/superadmin/orders` — all vendors' orders
- `GET /api/superadmin/dashboard` — platform-wide stats (GMV, vendor count, order count)
- Superadmin category/coupon CRUD (global, not vendor-scoped)

## 🔲 Phase 4 — Commission & Payouts
- `models/Payout.model.js` — vendor earnings ledger, withdrawal requests
- Commission calculation on `save-order` route
- `GET /api/vendor/earnings` — vendor's earnings summary
- `POST /api/vendor/payout-request` — request withdrawal
- `GET /api/superadmin/payouts` — all payout requests
- `PATCH /api/superadmin/payouts/[id]` — approve/reject payout

## 🔲 Phase 5 — Public Storefront
- `app/(root)/(website)/store/[slug]/page.jsx` — public vendor store page
- Products show "Sold by [vendor name]" on product detail page
- Shop page: filter by vendor
- Vendor store ratings (aggregate from reviews)
