'use client'
import React, { useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useForm } from 'react-hook-form'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { showToast } from '@/lib/showToast'
import { LuStore, LuClock } from 'react-icons/lu'

const statusBanner = {
    pending: { color: 'bg-amber-50 border-amber-200 text-amber-800', icon: LuClock, message: 'Your store application is under review. You will be notified once approved.' },
    rejected: { color: 'bg-red-50 border-red-200 text-red-800', icon: null, message: 'Your application was rejected. Please contact support for more information.' },
    suspended: { color: 'bg-gray-50 border-gray-200 text-gray-800', icon: null, message: 'Your store has been suspended. Please contact support.' },
}

const StoreProfilePage = () => {
    const qc = useQueryClient()

    const { data: vendorData, isLoading } = useQuery({
        queryKey: ['vendor-profile'],
        queryFn: async () => {
            const res = await axios.get('/api/vendor/profile')
            return res.data?.data?.vendor
        }
    })

    const form = useForm({
        defaultValues: {
            storeName: '',
            storeDescription: '',
            contactEmail: '',
            contactPhone: '',
            address: '',
        }
    })

    useEffect(() => {
        if (vendorData) {
            form.reset({
                storeName: vendorData.storeName || '',
                storeDescription: vendorData.storeDescription || '',
                contactEmail: vendorData.contactEmail || '',
                contactPhone: vendorData.contactPhone || '',
                address: vendorData.address || '',
            })
        }
    }, [vendorData])

    const updateMutation = useMutation({
        mutationFn: async (values) => {
            const res = await axios.patch('/api/vendor/profile', values)
            return res.data
        },
        onSuccess: () => {
            showToast('success', 'Store profile updated.')
            qc.invalidateQueries({ queryKey: ['vendor-profile'] })
        },
        onError: (err) => showToast('error', err.response?.data?.message || 'Update failed.')
    })

    if (isLoading) return <div className="pt-5 text-muted-foreground">Loading store profile...</div>

    const status = vendorData?.status
    const banner = statusBanner[status]

    return (
        <div className="pt-5 max-w-2xl">
            <div className="mb-6 flex items-center gap-3">
                <LuStore size={24} />
                <div>
                    <h1 className="text-2xl font-bold">Store Profile</h1>
                    <p className="text-sm text-muted-foreground">Manage your store details</p>
                </div>
            </div>

            {banner && (
                <div className={`border rounded-lg p-4 mb-6 flex items-start gap-3 ${banner.color}`}>
                    {banner.icon && <banner.icon size={18} className="mt-0.5 shrink-0" />}
                    <p className="text-sm font-medium">{banner.message}</p>
                </div>
            )}

            {vendorData?.rejectionReason && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm text-red-700">
                    <strong>Rejection reason:</strong> {vendorData.rejectionReason}
                </div>
            )}

            <Card>
                <CardHeader className="border-b pb-3">
                    <span className="font-semibold">Store Information</span>
                </CardHeader>
                <CardContent className="pt-5">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit((v) => updateMutation.mutate(v))} className="space-y-4">
                            <FormField control={form.control} name="storeName" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Store Name</FormLabel>
                                    <FormControl><Input {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />

                            <div>
                                <FormLabel className="text-sm font-medium">Store URL</FormLabel>
                                <div className="flex items-center border rounded-md overflow-hidden mt-1">
                                    <span className="px-3 py-2 bg-muted text-muted-foreground text-sm border-r">/store/</span>
                                    <span className="px-3 py-2 text-sm text-muted-foreground">{vendorData?.storeSlug}</span>
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">Store slug cannot be changed after registration</p>
                            </div>

                            <FormField control={form.control} name="storeDescription" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Store Description</FormLabel>
                                    <FormControl><Textarea rows={3} placeholder="Tell customers about your store..." {...field} /></FormControl>
                                </FormItem>
                            )} />

                            <div className="grid grid-cols-2 gap-4">
                                <FormField control={form.control} name="contactEmail" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Contact Email</FormLabel>
                                        <FormControl><Input type="email" {...field} /></FormControl>
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name="contactPhone" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Contact Phone</FormLabel>
                                        <FormControl><Input {...field} /></FormControl>
                                    </FormItem>
                                )} />
                            </div>

                            <FormField control={form.control} name="address" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Address</FormLabel>
                                    <FormControl><Input placeholder="City, State" {...field} /></FormControl>
                                </FormItem>
                            )} />

                            <div className="pt-2">
                                <Button type="submit" disabled={updateMutation.isPending}>
                                    {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>
            </Card>

            <Card className="mt-5">
                <CardHeader className="border-b pb-3">
                    <span className="font-semibold">Account Details</span>
                </CardHeader>
                <CardContent className="pt-4 space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Status</span>
                        <span className={`font-medium capitalize ${status === 'approved' ? 'text-green-600' : status === 'pending' ? 'text-amber-600' : 'text-red-600'}`}>
                            {status}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Commission Rate</span>
                        <span className="font-medium">{vendorData?.commissionRate ?? 10}%</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Member Since</span>
                        <span className="font-medium">{vendorData?.createdAt ? new Date(vendorData.createdAt).toLocaleDateString() : '—'}</span>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default StoreProfilePage
