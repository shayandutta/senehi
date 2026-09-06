'use client'
import React, { useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useSelector } from 'react-redux'
import useFetch from '@/hooks/useFetch'
import { SUPERADMIN_DASHBOARD } from '@/routes/SuperAdminRoute'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Area, AreaChart, CartesianGrid, XAxis, Pie, PieChart, Label } from 'recharts'
import {
    LuWallet, LuBanknote, LuReceipt, LuPercent, LuShoppingCart, LuPackage, LuStar, LuTrendingUp, LuTrendingDown, LuArrowRight,
} from 'react-icons/lu'
import { ADMIN_ORDER_SHOW, ADMIN_ORDER_DETAILS, ADMIN_PRODUCT_SHOW } from '@/routes/AdminPanelRoute'
import { VENDOR_EARNINGS } from '@/routes/VendorPanelRoute'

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

const Kpi = ({ icon: Icon, label, value, sub, accent = 'bg-primary', delta }) => (
    <div className="rounded-xl border bg-white dark:bg-card p-4 flex flex-col gap-2">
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
                        {delta >= 0 ? <LuTrendingUp size={12} /> : <LuTrendingDown size={12} />}
                        {Math.abs(delta)}%
                    </span>
                )}
                {sub}
            </span>
        )}
    </div>
)

const areaConfig = { revenue: { label: 'Earnings', color: '#8e51ff' } }

const VendorOverview = () => {
    const router = useRouter()
    const role = useSelector(s => s.authStore.auth?.role)
    const { data, loading, error } = useFetch('/api/dashboard/vendor/overview')

    useEffect(() => {
        if (role === 'superadmin') router.replace(SUPERADMIN_DASHBOARD)
    }, [role, router])

    if (role === 'superadmin') return null

    if (loading) {
        return (
            <div className="pt-5 space-y-6">
                <div className="grid lg:grid-cols-4 sm:grid-cols-2 gap-4">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="h-28 rounded-xl border bg-muted/40 animate-pulse" />
                    ))}
                </div>
                <div className="h-80 rounded-xl border bg-muted/40 animate-pulse" />
            </div>
        )
    }

    if (error || !data?.success) {
        return <p className="text-sm text-red-500 py-12 text-center">Could not load your analytics. {error}</p>
    }

    const d = data.data
    const statusData = Object.entries(d.orders.byStatus || {}).map(([k, v]) => ({
        status: k, count: v, label: STATUS_META[k]?.label || k, fill: STATUS_META[k]?.color || '#94a3b8',
    }))

    return (
        <div className="pt-5 space-y-6">
            {/* KPI grid */}
            <div className="grid lg:grid-cols-4 sm:grid-cols-2 gap-4">
                <Kpi icon={LuBanknote} label="Net earnings (lifetime)" value={inr(d.revenue.net)} accent="bg-emerald-500"
                    delta={d.revenue.momPct} sub={`${inr(d.revenue.thisMonth)} this month`} />
                <Kpi icon={LuWallet} label="Available balance" value={inr(d.payout.availableBalance)} accent="bg-violet-500"
                    sub={d.payout.pendingRequest ? `${inr(d.payout.pendingRequest)} requested` : `${inr(d.payout.paidOut)} paid out`} />
                <Kpi icon={LuReceipt} label="Gross revenue" value={inr(d.revenue.gross)} accent="bg-blue-500"
                    sub={`${d.catalogue.unitsSold} units sold`} />
                <Kpi icon={LuPercent} label="Platform commission" value={inr(d.revenue.commission)} accent="bg-amber-500"
                    sub="deducted lifetime" />
                <Kpi icon={LuShoppingCart} label="Orders" value={d.orders.total} accent="bg-cyan-500"
                    sub={`${d.orders.thisMonth} this month`} />
                <Kpi icon={LuTrendingUp} label="Avg order value" value={inr(d.revenue.aov)} accent="bg-pink-500"
                    sub="net, per order" />
                <Kpi icon={LuPackage} label="Live products" value={d.catalogue.products} accent="bg-indigo-500"
                    sub={<Link href={ADMIN_PRODUCT_SHOW} className="text-primary hover:underline">manage</Link>} />
                <Kpi icon={LuStar} label="Avg rating" value={d.ratings.avg ?? '—'} accent="bg-yellow-500"
                    sub={`${d.ratings.count} reviews`} />
            </div>

            {d.orders.needsAction > 0 && (
                <Link href={ADMIN_ORDER_SHOW}
                    className="flex items-center justify-between rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm">
                    <span className="font-medium text-amber-800 dark:text-amber-200">
                        {d.orders.needsAction} order{d.orders.needsAction > 1 ? 's' : ''} awaiting fulfilment
                    </span>
                    <LuArrowRight size={16} className="text-amber-700" />
                </Link>
            )}

            {/* Charts */}
            <div className="grid lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 p-0">
                    <CardHeader className="py-3 px-4 border-b [.border-b]:pb-3">
                        <span className="font-semibold">Earnings — last 12 months</span>
                    </CardHeader>
                    <CardContent className="pt-4">
                        <ChartContainer config={areaConfig} className="h-[280px] w-full">
                            <AreaChart data={d.monthly} margin={{ left: 4, right: 8 }}>
                                <defs>
                                    <linearGradient id="fillRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--color-revenue)" stopOpacity={0.7} />
                                        <stop offset="95%" stopColor="var(--color-revenue)" stopOpacity={0.05} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                                <ChartTooltip cursor content={<ChartTooltipContent />} />
                                <Area dataKey="revenue" type="monotone" stroke="var(--color-revenue)" fill="url(#fillRev)" strokeWidth={2} />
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
                                                    <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-2xl font-bold">
                                                        {d.orders.total}
                                                    </tspan>
                                                    <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 20} className="fill-muted-foreground text-xs">
                                                        orders
                                                    </tspan>
                                                </text>
                                            ) : null} />
                                        </Pie>
                                    </PieChart>
                                </ChartContainer>
                                <ul className="mt-3 space-y-1.5">
                                    {statusData.map(s => (
                                        <li key={s.status} className="flex items-center justify-between text-xs">
                                            <span className="flex items-center gap-2">
                                                <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.fill }} />
                                                {s.label}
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

            {/* Top products + recent orders */}
            <div className="grid lg:grid-cols-2 gap-6">
                <Card className="p-0">
                    <CardHeader className="py-3 px-4 border-b [.border-b]:pb-3">
                        <span className="font-semibold">Top products by earnings</span>
                    </CardHeader>
                    <CardContent className="pt-3">
                        {d.topProducts.length ? (
                            <ul className="space-y-3">
                                {d.topProducts.map((p, i) => (
                                    <li key={i} className="flex items-center gap-3 text-sm">
                                        <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold shrink-0">
                                            {i + 1}
                                        </span>
                                        <span className="flex-1 line-clamp-1">{p.name}</span>
                                        <span className="text-muted-foreground text-xs">{p.units} sold</span>
                                        <span className="font-semibold">{inr(p.revenue)}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="text-sm text-muted-foreground text-center py-8">No sales yet</p>}
                    </CardContent>
                </Card>

                <Card className="p-0">
                    <CardHeader className="py-3 px-4 border-b [.border-b]:pb-3 flex-row items-center justify-between">
                        <span className="font-semibold">Recent orders</span>
                        <Link href={ADMIN_ORDER_SHOW} className="text-xs text-primary hover:underline">View all</Link>
                    </CardHeader>
                    <CardContent className="pt-2">
                        {d.recentOrders.length ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <tbody>
                                        {d.recentOrders.map(o => (
                                            <tr key={o._id} className="border-b last:border-0">
                                                <td className="py-2 pr-2">
                                                    <Link href={ADMIN_ORDER_DETAILS(o.order_id)} className="text-primary hover:underline font-medium">
                                                        #{o.order_id?.slice(-8) || o._id.slice(-8)}
                                                    </Link>
                                                    <div className="text-xs text-muted-foreground">{o.name}</div>
                                                </td>
                                                <td className="py-2 pr-2 text-xs">
                                                    <span className="px-2 py-0.5 rounded-full capitalize text-white text-[10px]"
                                                        style={{ background: STATUS_META[o.status]?.color || '#94a3b8' }}>
                                                        {STATUS_META[o.status]?.label || o.status}
                                                    </span>
                                                </td>
                                                <td className="py-2 text-right font-semibold">{inr(o.amount)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : <p className="text-sm text-muted-foreground text-center py-8">No orders yet</p>}
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-end">
                <Link href={VENDOR_EARNINGS} className="text-sm text-primary hover:underline flex items-center gap-1">
                    Full earnings & payouts <LuArrowRight size={14} />
                </Link>
            </div>
        </div>
    )
}

export default VendorOverview
