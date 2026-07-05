'use client'
import React from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { LuStore, LuUsers, LuShoppingBag, LuTrendingUp, LuIndianRupee } from 'react-icons/lu'
import { MdOutlinePendingActions } from 'react-icons/md'
import { SUPERADMIN_VENDORS, SUPERADMIN_ORDERS, SUPERADMIN_VENDOR_DETAILS } from '@/routes/SuperAdminRoute'

const StatCard = ({ icon: Icon, label, value, color, href }) => (
    <Link href={href || '#'}>
        <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="flex items-center gap-4 py-5">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}>
                    <Icon size={22} className="text-white" />
                </div>
                <div>
                    <p className="text-2xl font-bold">{value ?? '—'}</p>
                    <p className="text-sm text-muted-foreground">{label}</p>
                </div>
            </CardContent>
        </Card>
    </Link>
)

const SuperAdminDashboard = () => {
    const { data } = useQuery({
        queryKey: ['superadmin-dashboard'],
        queryFn: async () => {
            const res = await axios.get('/api/superadmin/dashboard')
            return res.data?.data
        }
    })

    const pending = data?.vendors?.pending ?? 0

    return (
        <div className="pt-5">
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
                <p className="text-muted-foreground text-sm">Platform-wide overview</p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard icon={LuStore} label="Total Vendors" value={data?.vendors?.total} color="bg-blue-500" href={SUPERADMIN_VENDORS} />
                <StatCard icon={MdOutlinePendingActions} label="Pending Approvals" value={pending} color="bg-amber-500" href={`${SUPERADMIN_VENDORS}?status=pending`} />
                <StatCard icon={LuShoppingBag} label="Total Orders" value={data?.orders} color="bg-green-500" href={SUPERADMIN_ORDERS} />
                <StatCard icon={LuUsers} label="Customers" value={data?.customers} color="bg-purple-500" />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
                <Card className="col-span-1">
                    <CardContent className="flex items-center gap-4 py-5">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center bg-emerald-500">
                            <LuIndianRupee size={22} className="text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">₹{data?.gmv?.toFixed(0) ?? '0'}</p>
                            <p className="text-sm text-muted-foreground">Gross Merchandise Value</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="col-span-1">
                    <CardContent className="flex items-center gap-4 py-5">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center bg-violet-500">
                            <LuTrendingUp size={22} className="text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">₹{data?.totalCommission?.toFixed(0) ?? '0'}</p>
                            <p className="text-sm text-muted-foreground">Platform Commission Earned</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {pending > 0 && (
                <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 mb-6">
                    <CardContent className="flex items-center justify-between py-4">
                        <div className="flex items-center gap-3">
                            <MdOutlinePendingActions size={20} className="text-amber-600" />
                            <span className="font-medium text-amber-800 dark:text-amber-400">
                                {pending} vendor{pending > 1 ? 's' : ''} waiting for approval
                            </span>
                        </div>
                        <Button asChild size="sm" className="bg-amber-600 hover:bg-amber-700">
                            <Link href={`${SUPERADMIN_VENDORS}?status=pending`}>Review Now</Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                    <CardHeader className="pb-3 border-b">
                        <div className="flex justify-between items-center">
                            <span className="font-semibold">Recent Vendor Applications</span>
                            <Button asChild variant="outline" size="sm">
                                <Link href={SUPERADMIN_VENDORS}>View All</Link>
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <RecentVendors />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-3 border-b">
                        <div className="flex justify-between items-center">
                            <span className="font-semibold">Top Vendors by Revenue</span>
                            <Button asChild variant="outline" size="sm">
                                <Link href={SUPERADMIN_VENDORS}>View All</Link>
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <TopVendors vendors={data?.topVendors} />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

const statusColor = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    suspended: 'bg-gray-100 text-gray-600',
}

const RecentVendors = () => {
    const { data, isLoading } = useQuery({
        queryKey: ['superadmin-recent-vendors'],
        queryFn: async () => {
            const res = await axios.get('/api/vendor/get?limit=5')
            return res.data?.data?.vendors || []
        }
    })

    if (isLoading) return <p className="text-sm text-muted-foreground text-center py-6">Loading...</p>
    if (!data?.length) return <p className="text-sm text-muted-foreground text-center py-6">No vendors yet</p>

    return (
        <div className="space-y-3">
            {data.map((v) => (
                <Link key={v._id} href={SUPERADMIN_VENDOR_DETAILS(v._id)} className="flex items-center justify-between hover:bg-muted/50 px-1 py-1 rounded transition-colors">
                    <div>
                        <p className="font-medium text-sm">{v.storeName}</p>
                        <p className="text-xs text-muted-foreground">{v.user?.email}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusColor[v.status]}`}>
                        {v.status}
                    </span>
                </Link>
            ))}
        </div>
    )
}

const TopVendors = ({ vendors }) => {
    if (!vendors?.length) return <p className="text-sm text-muted-foreground text-center py-6">No revenue data yet</p>

    return (
        <div className="space-y-3">
            {vendors.map((v) => (
                <Link key={v._id} href={SUPERADMIN_VENDOR_DETAILS(v._id)} className="flex items-center justify-between hover:bg-muted/50 px-1 py-1 rounded transition-colors">
                    <div>
                        <p className="font-medium text-sm">{v.storeName}</p>
                        <p className="text-xs text-muted-foreground">{v.orderCount} orders · {v.commissionRate}% commission</p>
                    </div>
                    <span className="text-sm font-semibold">₹{v.revenue.toFixed(0)}</span>
                </Link>
            ))}
        </div>
    )
}

export default SuperAdminDashboard
