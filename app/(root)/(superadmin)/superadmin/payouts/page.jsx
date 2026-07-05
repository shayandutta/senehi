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
import { SUPERADMIN_DASHBOARD, SUPERADMIN_VENDOR_DETAILS } from '@/routes/SuperAdminRoute'
import Link from 'next/link'
import { LuIndianRupee } from 'react-icons/lu'

const breadcrumbData = [
    { href: SUPERADMIN_DASHBOARD, label: 'Home' },
    { href: '', label: 'Payouts' },
]

const STATUS_TABS = ['all', 'pending', 'approved', 'processing', 'paid', 'rejected']

const statusColor = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    approved: 'bg-blue-100 text-blue-700 border-blue-200',
    processing: 'bg-purple-100 text-purple-700 border-purple-200',
    paid: 'bg-green-100 text-green-700 border-green-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
}

const SuperAdminPayoutsPage = () => {
    const [activeTab, setActiveTab] = useState('pending')
    const [actionModal, setActionModal] = useState({ open: false, payout: null, action: '' })
    const [adminNote, setAdminNote] = useState('')
    const [transactionId, setTransactionId] = useState('')
    const qc = useQueryClient()

    const { data, isLoading } = useQuery({
        queryKey: ['superadmin-payouts', activeTab],
        queryFn: async () => {
            const res = await axios.get(`/api/superadmin/payouts?status=${activeTab}&limit=50`)
            return res.data?.data?.payouts || []
        }
    })

    const actionMutation = useMutation({
        mutationFn: async ({ id, action, adminNote, transactionId }) => {
            const res = await axios.patch(`/api/superadmin/payouts/${id}`, { action, adminNote, transactionId })
            return res.data
        },
        onSuccess: (_, vars) => {
            showToast('success', `Payout ${vars.action}ed.`)
            qc.invalidateQueries({ queryKey: ['superadmin-payouts'] })
            setActionModal({ open: false, payout: null, action: '' })
            setAdminNote('')
            setTransactionId('')
        },
        onError: (err) => showToast('error', err.response?.data?.message || 'Action failed.')
    })

    const openModal = (payout, action) => {
        setActionModal({ open: true, payout, action })
        setAdminNote('')
        setTransactionId('')
    }

    const handleAction = () => {
        actionMutation.mutate({
            id: actionModal.payout._id,
            action: actionModal.action,
            adminNote,
            transactionId
        })
    }

    return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />

            <div className="mb-6">
                <h1 className="text-2xl font-bold">Payout Requests</h1>
                <p className="text-muted-foreground text-sm">Review and process vendor withdrawal requests</p>
            </div>

            <div className="flex gap-2 mb-5 flex-wrap">
                {STATUS_TABS.map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${activeTab === tab ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {isLoading ? (
                <p className="text-center text-muted-foreground py-12">Loading...</p>
            ) : !data?.length ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-16 gap-2 text-muted-foreground">
                        <LuIndianRupee size={36} className="opacity-30" />
                        <p className="text-sm">No {activeTab !== 'all' ? activeTab : ''} payout requests</p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-3">
                    {data.map((payout) => (
                        <Card key={payout._id}>
                            <CardContent className="py-4">
                                <div className="flex items-start justify-between flex-wrap gap-4">
                                    <div>
                                        <div className="flex items-center gap-3 mb-1 flex-wrap">
                                            <p className="text-xl font-bold">₹{payout.amount.toFixed(2)}</p>
                                            <span className={`text-xs px-2 py-0.5 rounded-full border capitalize font-medium ${statusColor[payout.status]}`}>
                                                {payout.status}
                                            </span>
                                        </div>
                                        {payout.vendor && (
                                            <Link href={SUPERADMIN_VENDOR_DETAILS(payout.vendor._id)} className="text-sm font-medium hover:underline">
                                                {payout.vendor.storeName}
                                            </Link>
                                        )}
                                        <div className="flex gap-4 text-xs text-muted-foreground mt-1 flex-wrap">
                                            <span>Requested {new Date(payout.createdAt).toLocaleDateString()}</span>
                                            {payout.processedAt && <span>Processed {new Date(payout.processedAt).toLocaleDateString()}</span>}
                                            {payout.transactionId && <span>Txn: {payout.transactionId}</span>}
                                        </div>
                                        {payout.bankSnapshot && Object.values(payout.bankSnapshot).some(Boolean) && (
                                            <div className="mt-2 text-xs text-muted-foreground space-y-0.5">
                                                {payout.bankSnapshot.bankName && <p>Bank: {payout.bankSnapshot.bankName}</p>}
                                                {payout.bankSnapshot.accountNumber && (
                                                    <p>A/C: {'•'.repeat(Math.max(0, payout.bankSnapshot.accountNumber.length - 4)) + payout.bankSnapshot.accountNumber.slice(-4)}</p>
                                                )}
                                                {payout.bankSnapshot.ifscCode && <p>IFSC: {payout.bankSnapshot.ifscCode}</p>}
                                                {payout.bankSnapshot.upiId && <p>UPI: {payout.bankSnapshot.upiId}</p>}
                                            </div>
                                        )}
                                        {payout.adminNote && (
                                            <p className="text-xs text-muted-foreground mt-1">Note: {payout.adminNote}</p>
                                        )}
                                    </div>

                                    <div className="flex gap-2 flex-wrap shrink-0">
                                        {payout.status === 'pending' && (
                                            <>
                                                <Button size="sm" variant="outline" className="text-blue-700 border-blue-300 hover:bg-blue-50"
                                                    onClick={() => openModal(payout, 'approve')}>
                                                    Approve
                                                </Button>
                                                <Button size="sm" variant="outline" className="text-red-700 border-red-300 hover:bg-red-50"
                                                    onClick={() => openModal(payout, 'reject')}>
                                                    Reject
                                                </Button>
                                            </>
                                        )}
                                        {payout.status === 'approved' && (
                                            <Button size="sm" variant="outline" className="text-purple-700 border-purple-300 hover:bg-purple-50"
                                                onClick={() => openModal(payout, 'processing')}>
                                                Mark Processing
                                            </Button>
                                        )}
                                        {payout.status === 'processing' && (
                                            <Button size="sm" variant="outline" className="text-green-700 border-green-300 hover:bg-green-50"
                                                onClick={() => openModal(payout, 'paid')}>
                                                Mark Paid
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <Dialog open={actionModal.open} onOpenChange={(o) => !o && setActionModal({ open: false, payout: null, action: '' })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="capitalize">{actionModal.action} Payout Request</DialogTitle>
                    </DialogHeader>
                    <div className="py-2 space-y-3">
                        {actionModal.payout && (
                            <p className="text-sm text-muted-foreground">
                                Amount: <strong>₹{actionModal.payout.amount?.toFixed(2)}</strong> · {actionModal.payout.vendor?.storeName}
                            </p>
                        )}
                        {actionModal.action === 'paid' && (
                            <div>
                                <label className="text-sm font-medium mb-1 block">Transaction ID (optional)</label>
                                <Input placeholder="UTR / transaction reference" value={transactionId} onChange={e => setTransactionId(e.target.value)} />
                            </div>
                        )}
                        <div>
                            <label className="text-sm font-medium mb-1 block">Note (optional)</label>
                            <Input placeholder="Internal note for vendor..." value={adminNote} onChange={e => setAdminNote(e.target.value)} />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setActionModal({ open: false, payout: null, action: '' })}>Cancel</Button>
                        <Button
                            onClick={handleAction}
                            disabled={actionMutation.isPending}
                            variant={actionModal.action === 'reject' ? 'destructive' : 'default'}
                        >
                            Confirm
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default SuperAdminPayoutsPage
