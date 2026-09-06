'use client'
import React from 'react'
import { useParams } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import Link from 'next/link'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import BreadCrumb from '@/components/Application/Admin/BreadCrumb'
import { showToast } from '@/lib/showToast'
import { SUPERADMIN_DASHBOARD, SUPERADMIN_VENDORS } from '@/routes/SuperAdminRoute'
import { LuStore, LuPackage, LuShoppingCart, LuTrendingUp, LuPhone, LuMail, LuMapPin } from 'react-icons/lu'
import { MdOutlineCheckCircle, MdOutlineCancel, MdBlock } from 'react-icons/md'

const statusColor = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    approved: 'bg-green-100 text-green-700 border-green-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
    suspended: 'bg-gray-100 text-gray-600 border-gray-200',
}

const StatCard = ({ icon: Icon, label, value, color }) => (
    <Card>
        <CardContent className="flex items-center gap-4 py-4">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${color}`}>
                <Icon size={18} className="text-white" />
            </div>
            <div>
                <p className="text-xl font-bold">{value ?? '—'}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
            </div>
        </CardContent>
    </Card>
)

const VendorDetailPage = () => {
    const { id } = useParams()
    const qc = useQueryClient()

    const breadcrumbData = [
        { href: SUPERADMIN_DASHBOARD, label: 'Home' },
        { href: SUPERADMIN_VENDORS, label: 'Vendors' },
        { href: '', label: 'Vendor Detail' },
    ]

    const { data, isLoading, isError } = useQuery({
        queryKey: ['superadmin-vendor-detail', id],
        queryFn: async () => {
            const res = await axios.get(`/api/superadmin/vendors/${id}`)
            return res.data?.data
        },
        enabled: !!id
    })

    const vendorId = data?.vendor?._id

    const { data: categories = [] } = useQuery({
        queryKey: ['vendor-catalogue-categories', vendorId],
        queryFn: async () => {
            const res = await axios.get(`/api/category?deleteType=SD&vendor=${vendorId}&size=500`)
            return res.data?.data || []
        },
        enabled: !!vendorId,
    })

    const { data: productList } = useQuery({
        queryKey: ['vendor-catalogue-products', vendorId],
        queryFn: async () => {
            const res = await axios.get(`/api/product?deleteType=SD&vendor=${vendorId}&size=500`)
            return res.data?.data || []
        },
        enabled: !!vendorId,
    })
    const products = productList || []

    const { data: variantList } = useQuery({
        queryKey: ['vendor-catalogue-variants', vendorId],
        queryFn: async () => {
            const res = await axios.get(`/api/product-variant?deleteType=SD&vendor=${vendorId}&size=500`)
            return res.data?.data || []
        },
        enabled: !!vendorId,
    })
    const variants = variantList || []

    const actionMutation = useMutation({
        mutationFn: async ({ action, reason }) => {
            const res = await axios.patch(`/api/vendor/${id}/approve`, { action, reason })
            return res.data
        },
        onSuccess: (_, vars) => {
            showToast('success', `Vendor ${vars.action}d successfully.`)
            qc.invalidateQueries({ queryKey: ['superadmin-vendor-detail', id] })
            qc.invalidateQueries({ queryKey: ['superadmin-vendors'] })
        },
        onError: (err) => showToast('error', err.response?.data?.message || 'Action failed.')
    })

    if (isLoading) return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <p className="text-muted-foreground py-12 text-center">Loading vendor...</p>
        </div>
    )

    if (isError || !data) return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <p className="text-red-500 py-12 text-center">Vendor not found.</p>
        </div>
    )

    const { vendor, stats, monthlySales } = data

    return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />

            {/* Header */}
            <Card className="mb-6">
                <CardContent className="py-5">
                    <div className="flex items-start gap-4 flex-wrap">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            {vendor.logo?.url
                                ? <img src={vendor.logo.url} className="w-16 h-16 rounded-full object-cover" alt={vendor.storeName} />
                                : <LuStore size={24} className="text-primary" />
                            }
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap mb-1">
                                <h1 className="text-2xl font-bold">{vendor.storeName}</h1>
                                <span className={`text-xs px-2 py-0.5 rounded-full border capitalize font-medium ${statusColor[vendor.status]}`}>
                                    {vendor.status}
                                </span>
                                <span className="text-xs bg-muted px-2 py-0.5 rounded">
                                    {vendor.commissionRate}% commission
                                </span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-1">/store/{vendor.storeSlug}</p>
                            {vendor.storeDescription && (
                                <p className="text-sm text-foreground/70 mb-2">{vendor.storeDescription}</p>
                            )}
                            <div className="flex gap-4 text-xs text-muted-foreground flex-wrap">
                                {vendor.contactEmail && <span className="flex items-center gap-1"><LuMail size={12} />{vendor.contactEmail}</span>}
                                {vendor.contactPhone && <span className="flex items-center gap-1"><LuPhone size={12} />{vendor.contactPhone}</span>}
                                {vendor.address && <span className="flex items-center gap-1"><LuMapPin size={12} />{vendor.address}</span>}
                                <span>Joined {new Date(vendor.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                        <div className="flex gap-2 flex-wrap shrink-0">
                            {vendor.status !== 'approved' && (
                                <Button size="sm" variant="outline" className="text-green-700 border-green-300 hover:bg-green-50"
                                    onClick={() => actionMutation.mutate({ action: 'approve' })}
                                    disabled={actionMutation.isPending}>
                                    <MdOutlineCheckCircle size={15} className="mr-1" /> Approve
                                </Button>
                            )}
                            {vendor.status === 'approved' && (
                                <Button size="sm" variant="outline" className="text-gray-700 border-gray-300 hover:bg-gray-50"
                                    onClick={() => actionMutation.mutate({ action: 'suspend' })}
                                    disabled={actionMutation.isPending}>
                                    <MdBlock size={15} className="mr-1" /> Suspend
                                </Button>
                            )}
                            {vendor.status !== 'rejected' && vendor.status !== 'suspended' && vendor.status !== 'approved' && (
                                <Button size="sm" variant="outline" className="text-red-700 border-red-300 hover:bg-red-50"
                                    onClick={() => actionMutation.mutate({ action: 'reject' })}
                                    disabled={actionMutation.isPending}>
                                    <MdOutlineCancel size={15} className="mr-1" /> Reject
                                </Button>
                            )}
                            {vendor.status === 'suspended' && (
                                <Button size="sm" variant="outline"
                                    onClick={() => actionMutation.mutate({ action: 'unsuspend' })}
                                    disabled={actionMutation.isPending}>
                                    Unsuspend
                                </Button>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard icon={LuPackage} label="Products" value={stats?.products} color="bg-blue-500" />
                <StatCard icon={LuShoppingCart} label="Orders" value={stats?.orders} color="bg-green-500" />
                <StatCard icon={LuTrendingUp} label="Revenue" value={stats?.revenue ? `₹${stats.revenue.toFixed(0)}` : '₹0'} color="bg-purple-500" />
                <StatCard icon={LuTrendingUp} label="Platform Commission" value={stats?.commission ? `₹${stats.commission.toFixed(0)}` : '₹0'} color="bg-amber-500" />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Monthly Sales */}
                <Card>
                    <CardHeader className="pb-3 border-b [.border-b]:pb-2">
                        <span className="font-semibold">Monthly Sales (last 12 months)</span>
                    </CardHeader>
                    <CardContent className="pt-4">
                        {monthlySales?.length ? (
                            <div className="space-y-2">
                                {monthlySales.map((m, i) => (
                                    <div key={i} className="flex items-center justify-between text-sm">
                                        <span className="text-muted-foreground">
                                            {new Date(m._id.year, m._id.month - 1).toLocaleString('default', { month: 'short', year: 'numeric' })}
                                        </span>
                                        <div className="flex gap-6">
                                            <span>{m.orders} orders</span>
                                            <span className="font-medium">₹{m.revenue.toFixed(0)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-6">No sales data yet</p>
                        )}
                    </CardContent>
                </Card>

                {/* Order Status Breakdown */}
                <Card>
                    <CardHeader className="pb-3 border-b [.border-b]:pb-2">
                        <span className="font-semibold">Orders by Status</span>
                    </CardHeader>
                    <CardContent className="pt-4">
                        {stats?.byStatus?.length ? (
                            <div className="space-y-2">
                                {stats.byStatus.map((s) => (
                                    <div key={s._id} className="flex items-center justify-between text-sm">
                                        <span className="capitalize text-muted-foreground">{s._id}</span>
                                        <div className="flex gap-6">
                                            <span>{s.count} orders</span>
                                            <span className="font-medium">₹{s.revenue.toFixed(0)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground text-center py-6">No orders yet</p>
                        )}
                    </CardContent>
                </Card>

                {/* Account Info */}
                {vendor.user && (
                    <Card>
                        <CardHeader className="pb-3 border-b [.border-b]:pb-2">
                            <span className="font-semibold">Account Details</span>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Name</span>
                                <span>{vendor.user.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Email</span>
                                <span>{vendor.user.email}</span>
                            </div>
                            {vendor.user.phone && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Phone</span>
                                    <span>{vendor.user.phone}</span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Registered</span>
                                <span>{new Date(vendor.user.createdAt).toLocaleDateString()}</span>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Bank Details */}
                {vendor.bankDetails && Object.values(vendor.bankDetails).some(Boolean) && (
                    <Card>
                        <CardHeader className="pb-3 border-b [.border-b]:pb-2">
                            <span className="font-semibold">Bank Details</span>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-2 text-sm">
                            {vendor.bankDetails.bankName && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Bank</span>
                                    <span>{vendor.bankDetails.bankName}</span>
                                </div>
                            )}
                            {vendor.bankDetails.accountName && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Account Name</span>
                                    <span>{vendor.bankDetails.accountName}</span>
                                </div>
                            )}
                            {vendor.bankDetails.accountNumber && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Account No.</span>
                                    <span>{'•'.repeat(vendor.bankDetails.accountNumber.length - 4) + vendor.bankDetails.accountNumber.slice(-4)}</span>
                                </div>
                            )}
                            {vendor.bankDetails.ifscCode && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">IFSC</span>
                                    <span>{vendor.bankDetails.ifscCode}</span>
                                </div>
                            )}
                            {vendor.bankDetails.upiId && (
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">UPI</span>
                                    <span>{vendor.bankDetails.upiId}</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>

            {/* Vendor catalogue */}
            <div className="mt-6 grid gap-6">
                <Card>
                    <CardHeader className="pb-3 border-b [.border-b]:pb-2">
                        <span className="font-semibold">Categories ({categories.length})</span>
                    </CardHeader>
                    <CardContent className="pt-4">
                        {categories.length ? (
                            <div className="flex flex-wrap gap-2">
                                {categories.map(c => (
                                    <span key={c._id} className="text-xs bg-muted px-2.5 py-1 rounded-full">
                                        {c.name}
                                    </span>
                                ))}
                            </div>
                        ) : <p className="text-sm text-muted-foreground text-center py-4">No categories</p>}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3 border-b [.border-b]:pb-2">
                        <span className="font-semibold">Products ({products.length})</span>
                    </CardHeader>
                    <CardContent className="pt-2">
                        {products.length ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-left text-xs text-muted-foreground border-b">
                                            <th className="py-2 pr-3">Name</th>
                                            <th className="py-2 pr-3">Category</th>
                                            <th className="py-2 pr-3">MRP</th>
                                            <th className="py-2 pr-3">Selling</th>
                                            <th className="py-2">Discount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {products.map(p => (
                                            <tr key={p._id} className="border-b last:border-0">
                                                <td className="py-2 pr-3">{p.name}</td>
                                                <td className="py-2 pr-3 text-muted-foreground">{p.category ?? '—'}</td>
                                                <td className="py-2 pr-3">₹{p.mrp}</td>
                                                <td className="py-2 pr-3">₹{p.sellingPrice}</td>
                                                <td className="py-2">{p.discountPercentage}%</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : <p className="text-sm text-muted-foreground text-center py-4">No products</p>}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3 border-b [.border-b]:pb-2">
                        <span className="font-semibold">Product Variants ({variants.length})</span>
                    </CardHeader>
                    <CardContent className="pt-2">
                        {variants.length ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-left text-xs text-muted-foreground border-b">
                                            <th className="py-2 pr-3">Product</th>
                                            <th className="py-2 pr-3">SKU</th>
                                            <th className="py-2 pr-3">Color</th>
                                            <th className="py-2 pr-3">Size</th>
                                            <th className="py-2 pr-3">MRP</th>
                                            <th className="py-2">Selling</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {variants.map(v => (
                                            <tr key={v._id} className="border-b last:border-0">
                                                <td className="py-2 pr-3">{v.product ?? '—'}</td>
                                                <td className="py-2 pr-3 text-muted-foreground">{v.sku}</td>
                                                <td className="py-2 pr-3">{v.color || '—'}</td>
                                                <td className="py-2 pr-3">{v.size || '—'}</td>
                                                <td className="py-2 pr-3">₹{v.mrp}</td>
                                                <td className="py-2">₹{v.sellingPrice}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : <p className="text-sm text-muted-foreground text-center py-4">No variants</p>}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export default VendorDetailPage
