'use client'
import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import BreadCrumb from '@/components/Application/Admin/BreadCrumb'
import { showToast } from '@/lib/showToast'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { ADMIN_DASHBOARD } from '@/routes/AdminPanelRoute'
import { LuWallet, LuTrendingUp, LuIndianRupee, LuArrowDownToLine } from 'react-icons/lu'

const breadcrumbData = [
    { href: ADMIN_DASHBOARD, label: 'Home' },
    { href: '', label: 'Earnings' },
]

const statusColor = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-blue-100 text-blue-700',
    processing: 'bg-purple-100 text-purple-700',
    paid: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
}

const StatCard = ({ icon: Icon, label, value, color }) => (
    <Card>
        <CardContent className="flex items-center gap-4 py-5">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}>
                <Icon size={22} className="text-white" />
            </div>
            <div>
                <p className="text-xl font-bold">{value}</p>
                <p className="text-sm text-muted-foreground">{label}</p>
            </div>
        </CardContent>
    </Card>
)

const EarningsPage = () => {
    const [withdrawModal, setWithdrawModal] = useState(false)
    const [amount, setAmount] = useState('')
    const qc = useQueryClient()

    const { data: earnings, isLoading: earningsLoading } = useQuery({
        queryKey: ['vendor-earnings'],
        queryFn: async () => {
            const res = await axios.get('/api/vendor/earnings')
            return res.data?.data
        }
    })

    const { data: payoutsData } = useQuery({
        queryKey: ['vendor-payouts'],
        queryFn: async () => {
            const res = await axios.get('/api/vendor/payouts?limit=20')
            return res.data?.data
        }
    })

    const requestMutation = useMutation({
        mutationFn: async (amount) => {
            const res = await axios.post('/api/vendor/payout-request', { amount })
            return res.data
        },
        onSuccess: () => {
            showToast('success', 'Payout request submitted.')
            setWithdrawModal(false)
            setAmount('')
            qc.invalidateQueries({ queryKey: ['vendor-earnings'] })
            qc.invalidateQueries({ queryKey: ['vendor-payouts'] })
        },
        onError: (err) => showToast('error', err.response?.data?.message || 'Failed to submit request.')
    })

    const handleWithdraw = () => {
        const val = parseFloat(amount)
        if (!val || val < 1) return showToast('error', 'Enter a valid amount.')
        requestMutation.mutate(val)
    }

    const fmt = (n) => `₹${(n ?? 0).toFixed(2)}`

    return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard icon={LuTrendingUp} label="Total Earned" value={fmt(earnings?.totalEarned)} color="bg-green-500" />
                <StatCard icon={LuIndianRupee} label="Platform Commission" value={fmt(earnings?.totalCommission)} color="bg-purple-500" />
                <StatCard icon={LuArrowDownToLine} label="Total Paid Out" value={fmt(earnings?.totalPaidOut)} color="bg-blue-500" />
                <StatCard icon={LuWallet} label="Available Balance" value={fmt(earnings?.availableBalance)} color="bg-emerald-500" />
            </div>

            <Card className="mb-6">
                <CardContent className="flex items-center justify-between py-4 flex-wrap gap-3">
                    <div>
                        <p className="font-semibold">Request Withdrawal</p>
                        <p className="text-sm text-muted-foreground">
                            Available: {fmt(earnings?.availableBalance)}
                            {earnings?.hasPendingRequest && (
                                <span className="ml-2 text-amber-600">· Pending request: {fmt(earnings?.pendingRequestAmount)}</span>
                            )}
                        </p>
                    </div>
                    <Button
                        onClick={() => setWithdrawModal(true)}
                        disabled={earningsLoading || earnings?.hasPendingRequest || !earnings?.availableBalance}
                    >
                        <LuArrowDownToLine size={16} className="mr-2" />
                        {earnings?.hasPendingRequest ? 'Request Pending' : 'Withdraw Funds'}
                    </Button>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-3 border-b [.border-b]:pb-2">
                    <h4 className="font-semibold">Payout History</h4>
                </CardHeader>
                <CardContent className="pt-4">
                    {!payoutsData?.payouts?.length ? (
                        <p className="text-sm text-muted-foreground text-center py-8">No payout requests yet</p>
                    ) : (
                        <div className="space-y-3">
                            {payoutsData.payouts.map((p) => (
                                <div key={p._id} className="flex items-start justify-between py-2 border-b last:border-0">
                                    <div>
                                        <p className="font-semibold">{fmt(p.amount)}</p>
                                        <p className="text-xs text-muted-foreground">
                                            Requested {new Date(p.createdAt).toLocaleDateString()}
                                            {p.processedAt && ` · Processed ${new Date(p.processedAt).toLocaleDateString()}`}
                                        </p>
                                        {p.transactionId && (
                                            <p className="text-xs text-muted-foreground">Txn: {p.transactionId}</p>
                                        )}
                                        {p.adminNote && (
                                            <p className="text-xs text-muted-foreground">Note: {p.adminNote}</p>
                                        )}
                                    </div>
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusColor[p.status]}`}>
                                        {p.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={withdrawModal} onOpenChange={setWithdrawModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Request Withdrawal</DialogTitle>
                    </DialogHeader>
                    <div className="py-2 space-y-2">
                        <p className="text-sm text-muted-foreground">Available balance: {fmt(earnings?.availableBalance)}</p>
                        <div>
                            <label className="text-sm font-medium mb-1 block">Amount (₹)</label>
                            <Input
                                type="number"
                                placeholder="Enter amount"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                min={1}
                                max={earnings?.availableBalance}
                            />
                        </div>
                        <Button
                            variant="link"
                            size="sm"
                            className="px-0 text-xs"
                            onClick={() => setAmount(String(earnings?.availableBalance ?? ''))}
                        >
                            Use full balance
                        </Button>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setWithdrawModal(false)}>Cancel</Button>
                        <Button onClick={handleWithdraw} disabled={requestMutation.isPending}>
                            Submit Request
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default EarningsPage
