'use client'
import React from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Area, AreaChart, CartesianGrid, XAxis, Pie, PieChart, Label } from 'recharts'
import {
    LuStore, LuUsers, LuShoppingBag, LuTrendingUp, LuTrendingDown, LuIndianRupee, LuPercent,
    LuPackage, LuStar, LuArrowRight,
} from 'react-icons/lu'
import { MdOutlinePendingActions } from 'react-icons/md'
import { SUPERADMIN_VENDORS, SUPERADMIN_ORDERS, SUPERADMIN_VENDOR_DETAILS } from '@/routes/SuperAdminRoute'

const inr = (n) => '₹' + (n ?? 0).toLocaleString('en-IN')

const STATUS_META = {
    awaiting_payment: { label: 'Awaiting payment', color: '#a1a1aa' },
    pending: { label: 'Pending', color: '#3b82f6' },
    processing: { label: 'Processing', color: '#eab308' },
    shipped: { label: 'Shipped', color: '#06b6d4' },
    delivered: { label: 'Delivered', color: '#22c55e' },
    cancelled: { label: 'Cancelled', color: '#ef4444' },
    unverified: { label: 'Unverified', color: '#f97316' },
}
const vStatusColor = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    suspended: 'bg-gray-100 text-gray-600',
}

const Kpi = ({ icon: Icon, label, value, sub, accent = 'bg-primary', delta, href }) => {
    const body = (
        <div className="rounded-xl border bg-white dark:bg-card p-4 flex flex-col gap-2 h-full">
            <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">{label}</span>
                <span className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${accent}`}>
                    <Icon size={15} />
                </span>
            </div>
            <span className="text-2xl font-bold leading-none">{value}</span>
            {(sub || delta != null) && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                    {delta != null && (
                        <span className={`flex items-center gap-0.5 font-medium ${delta >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                            {delta >= 0 ? <LuTrendingUp size={12} /> : <LuTrendingDown size={12} />}{Math.abs(delta)}%
                        </span>
                    )}
                    {sub}
                </span>
            )}
        </div>
    )
    return href ? <Link href={href} className="block hover:shadow-md transition-shadow rounded-xl">{body}</Link> : body
}

const areaConfig = { gmv: { label: 'GMV', color: '#8e51ff' } }

const SuperAdminDashboard = () => {
    const { data, isLoading, isError } = useQuery({
        queryKey: ['superadmin-dashboard'],
        queryFn: async () => (await axios.get('/api/superadmin/dashboard')).data?.data,
    })

    if (isLoading) {
        return (
            <div className="pt-5 space-y-6">
                <div className="grid lg:grid-cols-4 sm:grid-cols-2 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-28 rounded-xl border bg-muted/40 animate-pulse" />)}
                </div>
                <div className="h-80 rounded-xl border bg-muted/40 animate-pulse" />
            </div>
        )
    }
    if (isError || !data) return <p className="text-sm text-red-500 py-12 text-center">Could not load the dashboard.</p>

    const statusData = Object.entries(data.orders.byStatus || {}).map(([k, v]) => ({
        status: k, count: v, label: STATUS_META[k]?.label || k, fill: STATUS_META[k]?.color || '#94a3b8',
    }))

    return (
        <div className="pt-5 space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Platform analytics</h1>
                <p className="text-sm text-muted-foreground mt-0.5">Every vendor, order and rupee across Senehi.</p>
            </div>

            {/* KPIs */}
            <div className="grid lg:grid-cols-4 sm:grid-cols-2 gap-4">
                <Kpi icon={LuIndianRupee} label="GMV (lifetime)" value={inr(data.gmv.lifetime)} accent="bg-emerald-500"
                    delta={data.gmv.momPct} sub={`${inr(data.gmv.thisMonth)} this month`} />
                <Kpi icon={LuPercent} label="Commission earned" value={inr(data.commissionEarned)} accent="bg-violet-500"
                    sub="platform revenue, lifetime" />
                <Kpi icon={LuShoppingBag} label="Orders" value={data.orders.lifetime} accent="bg-cyan-500"
                    sub={`${data.orders.thisMonth} this month`} href={SUPERADMIN_ORDERS} />
                <Kpi icon={LuStore} label="Vendors" value={data.vendors.total} accent="bg-blue-500"
                    sub={`${data.vendors.approved} approved`} href={SUPERADMIN_VENDORS} />
                <Kpi icon={MdOutlinePendingActions} label="Pending approvals" value={data.vendors.pending} accent="bg-amber-500"
                    sub="need review" href={`${SUPERADMIN_VENDORS}?status=pending`} />
                <Kpi icon={LuUsers} label="Customers" value={data.customers} accent="bg-pink-500" />
                <Kpi icon={LuPackage} label="Live products" value={data.catalogue.products} accent="bg-indigo-500"
                    sub={`${data.catalogue.categories} categories`} />
                <Kpi icon={LuStar} label="Reviews" value={data.reviews} accent="bg-yellow-500" />
            </div>

            {data.vendors.pending > 0 && (
                <Link href={`${SUPERADMIN_VENDORS}?status=pending`}
                    className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm">
                    <span className="font-medium text-amber-800 dark:text-amber-200">
                        {data.vendors.pending} vendor{data.vendors.pending > 1 ? 's' : ''} waiting for approval
                    </span>
                    <LuArrowRight size={16} className="text-amber-700" />
                </Link>
            )}

            {/* charts */}
            <div className="grid lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 p-0">
                    <CardHeader className="py-3 px-4 border-b [.border-b]:pb-3">
                        <span className="font-semibold">GMV — last 12 months</span>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <ChartContainer config={areaConfig} className="h-[280px] w-full">
                            <AreaChart data={data.monthly} margin={{ left: 4, right: 8 }}>
                                <defs>
                                    <linearGradient id="fillGmv" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--color-gmv)" stopOpacity={0.7} />
                                        <stop offset="95%" stopColor="var(--color-gmv)" stopOpacity={0.05} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                                <ChartTooltip cursor content={<ChartTooltipContent />} />
                                <Area dataKey="gmv" type="monotone" stroke="var(--color-gmv)" fill="url(#fillGmv)" strokeWidth={2} />
                            </AreaChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card className="p-0">
                    <CardHeader className="py-3 px-4 border-b [.border-b]:pb-3">
                        <span className="font-semibold">Orders by status</span>
                    </CardHeader>
                    <CardContent className="pt-4">
                        {statusData.length ? (
                            <>
                                <ChartContainer config={{}} className="mx-auto aspect-square max-h-[200px]">
                                    <PieChart>
                                        <ChartTooltip content={<ChartTooltipContent nameKey="label" />} />
                                        <Pie data={statusData} dataKey="count" nameKey="label" innerRadius={55}>
                                            <Label content={({ viewBox }) => (viewBox && 'cx' in viewBox) ? (
                                                <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                                                    <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-2xl font-bold">{data.orders.lifetime}</tspan>
                                                    <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 20} className="fill-muted-foreground text-xs">orders</tspan>
                                                </text>
                                            ) : null} />
                                        </Pie>
                                    </PieChart>
                                </ChartContainer>
                                <ul className="mt-3 space-y-1.5">
                                    {statusData.map(s => (
                                        <li key={s.status} className="flex items-center justify-between text-xs">
                                            <span className="flex items-center gap-2">
                                                <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.fill }} />{s.label}
                                            </span>
                                            <span className="font-medium">{s.count}</span>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        ) : <p className="text-sm text-muted-foreground text-center py-10">No orders yet</p>}
                    </CardContent>
                </Card>
            </div>

            {/* top vendors */}
            <Card className="p-0">
                <CardHeader className="py-3 px-4 border-b [.border-b]:pb-3 flex-row items-center justify-between">
                    <span className="font-semibold">Vendor performance</span>
                    <Link href={SUPERADMIN_VENDORS} className="text-xs text-primary hover:underline">All vendors</Link>
                </CardHeader>
                <CardContent className="pt-2">
                    {data.topVendors.length ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs text-muted-foreground border-b">
                                        <th className="py-2 pr-3">Store</th>
                                        <th className="py-2 pr-3">Status</th>
                                        <th className="py-2 pr-3 text-right">Orders</th>
                                        <th className="py-2 pr-3 text-right">Units</th>
                                        <th className="py-2 pr-3 text-right">GMV</th>
                                        <th className="py-2 pr-3 text-right">Commission</th>
                                        <th className="py-2 text-right">Rate</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.topVendors.map(v => (
                                        <tr key={v._id} className="border-b last:border-0">
                                            <td className="py-2 pr-3">
                                                <Link href={SUPERADMIN_VENDOR_DETAILS(v._id)} className="text-primary hover:underline font-medium">
                                                    {v.storeName}
                                                </Link>
                                            </td>
                                            <td className="py-2 pr-3">
                                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${vStatusColor[v.status]}`}>{v.status}</span>
                                            </td>
                                            <td className="py-2 pr-3 text-right">{v.orderCount}</td>
                                            <td className="py-2 pr-3 text-right">{v.units}</td>
                                            <td className="py-2 pr-3 text-right font-semibold">{inr(v.gross)}</td>
                                            <td className="py-2 pr-3 text-right text-emerald-600">{inr(v.commission)}</td>
                                            <td className="py-2 text-right text-muted-foreground">{v.commissionRate}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <p className="text-sm text-muted-foreground text-center py-8">No vendor revenue yet</p>}
                </CardContent>
            </Card>

            {/* recent applications */}
            <Card className="p-0">
                <CardHeader className="py-3 px-4 border-b [.border-b]:pb-3 flex-row items-center justify-between">
                    <span className="font-semibold">Recent vendor applications</span>
                    <Link href={SUPERADMIN_VENDORS} className="text-xs text-primary hover:underline">View all</Link>
                </CardHeader>
                <CardContent className="pt-3">
                    {data.recentVendors.length ? (
                        <ul className="space-y-2">
                            {data.recentVendors.map(v => (
                                <li key={v._id}>
                                    <Link href={SUPERADMIN_VENDOR_DETAILS(v._id)}
                                        className="flex items-center justify-between hover:bg-muted/50 px-2 py-1.5 rounded transition-colors">
                                        <span>
                                            <span className="font-medium text-sm">{v.storeName}</span>
                                            <span className="block text-xs text-muted-foreground">{v.email}</span>
                                        </span>
                                        <span className="flex items-center gap-3">
                                            <span className="text-xs text-muted-foreground">{new Date(v.createdAt).toLocaleDateString()}</span>
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${vStatusColor[v.status]}`}>{v.status}</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    ) : <p className="text-sm text-muted-foreground text-center py-6">No vendors yet</p>}
                </CardContent>
            </Card>
        </div>
    )
}

export default SuperAdminDashboard
