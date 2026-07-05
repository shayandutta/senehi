---
name: project-multivendor
description: Multi-vendor marketplace transformation — phases, what's done, what's next
metadata:
  type: project
---

Converting single-vendor ecommerce (rhino project) into multi-vendor marketplace.

**Why:** User wants current admin panel → vendor panel, new superadmin above all vendors, vendor registration → approval flow.

**Architecture:**
- `user` = customer (unchanged)
- `admin` = legacy vendor (backward compat, can access /admin/*)
- `vendor` = new standard vendor role (accesses /admin/* paths)
- `superadmin` = master admin (accesses /superadmin/*)

**Phase 1 DONE (2026-07-05):**
- Vendor.model.js, User roles updated, Product/Order vendor refs
- isAuthenticated() now accepts array of roles
- Middleware: 3-tier route guards
- Vendor register API + approve/reject/suspend API
- Vendor profile API (GET/PATCH)
- Superadmin dashboard + vendor management UI pages
- Vendor registration page (/auth/register-vendor)
- Store profile page (/admin/store-profile)
- Plan file at: /Users/shayan/Desktop/rhino/multi-vendor-plan.md

**Phase 2 next:** Vendor data isolation in APIs (scope by vendorId), commission calculation on order save, pending vendor approval gate.

**How to apply:** When asked about this project, check multi-vendor-plan.md for current phase status.
