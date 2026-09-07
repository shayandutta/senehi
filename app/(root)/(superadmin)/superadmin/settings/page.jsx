'use client'
import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import BreadCrumb from '@/components/Application/Admin/BreadCrumb'
import { showToast } from '@/lib/showToast'
import { SUPERADMIN_DASHBOARD } from '@/routes/SuperAdminRoute'
import { LuCopy, LuCheck, LuShieldCheck } from 'react-icons/lu'

const breadcrumbData = [
    { href: SUPERADMIN_DASHBOARD, label: 'Home' },
    { href: '', label: 'Settings' },
]

const SuperAdminSettingsPage = () => {
    const qc = useQueryClient()
    const [secret, setSecret] = useState('')
    const [copied, setCopied] = useState(false)

    const { data } = useQuery({
        queryKey: ['superadmin-settings'],
        queryFn: async () => (await axios.get('/api/superadmin/settings')).data?.data,
    })

    const save = useMutation({
        mutationFn: async (value) => (await axios.put('/api/superadmin/settings', { key: 'razorpay_webhook_secret', value })).data,
        onSuccess: (r) => {
            if (!r.success) return showToast('error', r.message)
            showToast('success', 'Webhook secret saved.')
            setSecret('')
            qc.invalidateQueries({ queryKey: ['superadmin-settings'] })
        },
        onError: (e) => showToast('error', e.response?.data?.message || 'Save failed.'),
    })

    const wh = data?.razorpayWebhook
    const copyUrl = () => {
        navigator.clipboard.writeText(wh?.url || '')
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
    }

    return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />

            <div className="mb-6">
                <h1 className="text-2xl font-bold">Platform Settings</h1>
                <p className="text-muted-foreground text-sm">Payment gateway and integration configuration.</p>
            </div>

            <Card className="max-w-2xl">
                <CardHeader className="border-b [.border-b]:pb-3">
                    <div className="flex items-center gap-2">
                        <LuShieldCheck size={18} className="text-primary" />
                        <span className="font-semibold">Razorpay Webhook</span>
                    </div>
                </CardHeader>
                <CardContent className="pt-5 space-y-5">
                    <p className="text-sm text-muted-foreground">
                        Add this URL in your Razorpay Dashboard → <strong>Settings → Webhooks</strong>, choose a secret,
                        subscribe to the events below, then paste the same secret here. The webhook confirms orders
                        even if the customer's browser closes right after paying.
                    </p>

                    <div>
                        <label className="text-xs font-medium text-muted-foreground">Webhook URL</label>
                        <div className="flex gap-2 mt-1">
                            <Input readOnly value={wh?.url || ''} className="font-mono text-xs" />
                            <Button type="button" variant="outline" size="icon" onClick={copyUrl}>
                                {copied ? <LuCheck size={15} /> : <LuCopy size={15} />}
                            </Button>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-medium text-muted-foreground">Events to subscribe</label>
                        <div className="flex flex-wrap gap-2 mt-1">
                            {(wh?.events || []).map(e => (
                                <span key={e} className="text-xs bg-muted px-2 py-1 rounded font-mono">{e}</span>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-medium text-muted-foreground">
                            Webhook secret {wh?.secretSet && <span className="text-green-600">· set ({wh.secretPreview})</span>}
                        </label>
                        <div className="flex gap-2 mt-1">
                            <Input
                                type="password"
                                placeholder={wh?.secretSet ? 'Enter a new secret to replace' : 'Paste the secret from Razorpay'}
                                value={secret}
                                onChange={e => setSecret(e.target.value)}
                            />
                            <Button
                                type="button"
                                onClick={() => save.mutate(secret)}
                                disabled={!secret.trim() || save.isPending}
                                className="bg-black text-white hover:bg-black/90"
                            >
                                {save.isPending ? 'Saving…' : 'Save'}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default SuperAdminSettingsPage
