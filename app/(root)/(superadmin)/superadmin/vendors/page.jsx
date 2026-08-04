'use client'
import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { showToast } from '@/lib/showToast'
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { LuStore, LuSearch, LuArrowRight } from 'react-icons/lu'
import { MdOutlineCheckCircle, MdOutlineCancel, MdBlock } from 'react-icons/md'
import Link from 'next/link'
import { SUPERADMIN_VENDOR_DETAILS } from '@/routes/SuperAdminRoute'

const STATUS_TABS = ['all', 'pending', 'approved', 'rejected', 'suspended']

const statusColor = {
    pending: 'bg-amber-100 text-amber-700 border-amber-200',
    approved: 'bg-green-100 text-green-700 border-green-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
    suspended: 'bg-gray-100 text-gray-600 border-gray-200',
}

const VendorsPage = () => {
    const [activeTab, setActiveTab] = useState('all')
    const [search, setSearch] = useState('')
    const [rejectModal, setRejectModal] = useState({ open: false, vendorId: null })
    const [rejectReason, setRejectReason] = useState('')
    const qc = useQueryClient()

    const { data, isLoading } = useQuery({
        queryKey: ['superadmin-vendors', activeTab],
        queryFn: async () => {
            const res = await axios.get(`/api/vendor/get?status=${activeTab}&limit=50`)
            return res.data?.data?.vendors || []
        }
    })

    const actionMutation = useMutation({
        mutationFn: async ({ id, action, reason }) => {
            const res = await axios.patch(`/api/vendor/${id}/approve`, { action, reason })
            return res.data
        },
        onSuccess: (_, vars) => {
            showToast('success', `Vendor ${vars.action}d successfully.`)
            qc.invalidateQueries({ queryKey: ['superadmin-vendors'] })
            qc.invalidateQueries({ queryKey: ['superadmin-vendor-stats'] })
            qc.invalidateQueries({ queryKey: ['superadmin-recent-vendors'] })
            setRejectModal({ open: false, vendorId: null })
            setRejectReason('')
        },
        onError: (err) => showToast('error', err.response?.data?.message || 'Action failed.')
    })

    const handleAction = (id, action) => {
        if (action === 'reject') {
            setRejectModal({ open: true, vendorId: id })
            return
        }
        actionMutation.mutate({ id, action })
    }

    const filtered = (data || []).filter(v =>
        !search ||
        v.storeName.toLowerCase().includes(search.toLowerCase()) ||
        v.user?.email?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="pt-5">
            <div className="mb-6 flex justify-between items-start flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Vendor Management</h1>
                    <p className="text-muted-foreground text-sm">Review and manage vendor applications</p>
                </div>
                <div className="relative w-64">
                    <LuSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input className="pl-9" placeholder="Search vendors..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
            </div>

            {/* Status tabs */}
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
                <div className="text-center py-12 text-muted-foreground">Loading vendors...</div>
            ) : !filtered.length ? (
                <div className="text-center py-16">
                    <LuStore size={40} className="mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">No {activeTab !== 'all' ? activeTab : ''} vendors found.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filtered.map((vendor) => (
                        <Card key={vendor._id} className="hover:shadow-sm transition-shadow">
                            <CardContent className="py-4">
                                <div className="flex items-start justify-between gap-4 flex-wrap">
                                    <Link href={SUPERADMIN_VENDOR_DETAILS(vendor._id)} className="flex items-start gap-3 group flex-1 min-w-0">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                            {vendor.logo?.url
                                                ? <img src={vendor.logo.url} className="w-10 h-10 rounded-full object-cover" alt={vendor.storeName} />
                                                : <LuStore size={18} className="text-primary" />
                                            }
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <p className="font-semibold group-hover:text-primary group-hover:underline transition-colors">{vendor.storeName}</p>
                                                <span className={`text-xs px-2 py-0.5 rounded-full border capitalize font-medium ${statusColor[vendor.status]}`}>
                                                    {vendor.status}
                                                </span>
                                                <LuArrowRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </div>
                                            <p className="text-sm text-muted-foreground">/store/{vendor.storeSlug}</p>
                                            <p className="text-sm text-muted-foreground mt-0.5">{vendor.user?.email}</p>
                                            {vendor.storeDescription && (
                                                <p className="text-sm mt-1 text-foreground/70 max-w-xl">{vendor.storeDescription}</p>
                                            )}
                                            <div className="flex gap-4 mt-1 text-xs text-muted-foreground flex-wrap">
                                                {vendor.contactPhone && <span>📞 {vendor.contactPhone}</span>}
                                                {vendor.address && <span>📍 {vendor.address}</span>}
                                                <span>📅 Applied {new Date(vendor.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            {vendor.rejectionReason && (
                                                <p className="text-xs text-red-600 mt-1">Rejection reason: {vendor.rejectionReason}</p>
                                            )}
                                        </div>
                                    </Link>

                                    <div className="flex gap-2 flex-wrap shrink-0">
                                        {vendor.status !== 'approved' && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="text-green-700 border-green-300 hover:bg-green-50"
                                                onClick={() => handleAction(vendor._id, 'approve')}
                                                disabled={actionMutation.isPending}
                                            >
                                                <MdOutlineCheckCircle size={15} className="mr-1" /> Approve
                                            </Button>
                                        )}
                                        {vendor.status !== 'rejected' && vendor.status !== 'suspended' && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="text-red-700 border-red-300 hover:bg-red-50"
                                                onClick={() => handleAction(vendor._id, 'reject')}
                                                disabled={actionMutation.isPending}
                                            >
                                                <MdOutlineCancel size={15} className="mr-1" /> Reject
                                            </Button>
                                        )}
                                        {vendor.status === 'approved' && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="text-gray-700 border-gray-300 hover:bg-gray-50"
                                                onClick={() => handleAction(vendor._id, 'suspend')}
                                                disabled={actionMutation.isPending}
                                            >
                                                <MdBlock size={15} className="mr-1" /> Suspend
                                            </Button>
                                        )}
                                        {vendor.status === 'suspended' && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => handleAction(vendor._id, 'unsuspend')}
                                                disabled={actionMutation.isPending}
                                            >
                                                Unsuspend
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Reject reason modal */}
            <Dialog open={rejectModal.open} onOpenChange={(o) => !o && setRejectModal({ open: false, vendorId: null })}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject Vendor Application</DialogTitle>
                    </DialogHeader>
                    <div className="py-2">
                        <label className="text-sm font-medium mb-1 block">Reason for rejection (optional)</label>
                        <Input
                            placeholder="e.g. Incomplete information, policy violation..."
                            value={rejectReason}
                            onChange={e => setRejectReason(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRejectModal({ open: false, vendorId: null })}>Cancel</Button>
                        <Button
                            variant="destructive"
                            onClick={() => actionMutation.mutate({ id: rejectModal.vendorId, action: 'reject', reason: rejectReason })}
                            disabled={actionMutation.isPending}
                        >
                            Confirm Reject
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default VendorsPage
