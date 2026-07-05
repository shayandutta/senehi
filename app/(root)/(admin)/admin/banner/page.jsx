'use client'
import BreadCrumb from '@/components/Application/Admin/BreadCrumb'
import { ADMIN_BANNER, ADMIN_DASHBOARD } from '@/routes/AdminPanelRoute'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { showToast } from '@/lib/showToast'
import axios from 'axios'
import { CldUploadWidget } from 'next-cloudinary'
import { useEffect, useState } from 'react'
import { FiUpload, FiTrash2 } from 'react-icons/fi'
import Image from 'next/image'

const breadcrumbData = [
    { href: ADMIN_DASHBOARD, label: 'Home' },
    { href: ADMIN_BANNER, label: 'Banners' },
]

const SLOTS = [1, 2, 3]
const TYPES = ['desktop', 'mobile']

const BannerSlotCard = ({ slot, data, onSaved, onDeleted }) => {
    const [saving, setSaving] = useState({ desktop: false, mobile: false })
    const [deleting, setDeleting] = useState({ desktop: false, mobile: false })

    const handleUpload = (type) => async (result) => {
        if (result.event !== 'success') return
        const info = result.info
        setSaving(s => ({ ...s, [type]: true }))
        try {
            const old_public_id = data?.[type]?.public_id || ''
            const { data: res } = await axios.post('/api/banner/save', {
                slot,
                type,
                public_id: info.public_id,
                secure_url: info.secure_url,
                old_public_id,
            })
            if (!res.success) throw new Error(res.message)
            showToast('success', `Banner ${slot} ${type} saved.`)
            onSaved(slot, type, { public_id: info.public_id, secure_url: info.secure_url })
        } catch (err) {
            showToast('error', err.message)
        } finally {
            setSaving(s => ({ ...s, [type]: false }))
        }
    }

    const handleDelete = (type) => async () => {
        if (!confirm(`Remove banner ${slot} ${type}?`)) return
        setDeleting(d => ({ ...d, [type]: true }))
        try {
            const { data: res } = await axios.post('/api/banner/delete', { slot, type })
            if (!res.success) throw new Error(res.message)
            showToast('success', `Banner ${slot} ${type} removed.`)
            onDeleted(slot, type)
        } catch (err) {
            showToast('error', err.message)
        } finally {
            setDeleting(d => ({ ...d, [type]: false }))
        }
    }

    return (
        <Card className="rounded shadow-sm">
            <CardHeader className="border-b px-4 pt-3 pb-2">
                <h4 className="text-lg font-semibold">Banner {slot}</h4>
            </CardHeader>
            <CardContent className="p-4 grid md:grid-cols-2 grid-cols-1 gap-6">
                {TYPES.map(type => {
                    const img = data?.[type]?.secure_url
                    return (
                        <div key={type} className="flex flex-col gap-3">
                            <p className="text-sm font-medium capitalize text-muted-foreground">{type}</p>
                            <div className="border rounded-md overflow-hidden bg-gray-50 flex items-center justify-center h-40 relative">
                                {img
                                    ? <Image src={img} alt={`Banner ${slot} ${type}`} fill className="object-cover" />
                                    : <p className="text-sm text-muted-foreground">No image</p>
                                }
                            </div>
                            <div className="flex gap-2">
                                <CldUploadWidget
                                    signatureEndpoint="/api/cloudinary-signature"
                                    uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
                                    onSuccess={handleUpload(type)}
                                    config={{
                                        cloud: {
                                            cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
                                            apiKey: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
                                        }
                                    }}
                                    options={{ multiple: false, sources: ['local', 'url'] }}
                                >
                                    {({ open }) => (
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={() => open()}
                                            disabled={saving[type]}
                                            className="flex-1"
                                        >
                                            <FiUpload className="mr-1" />
                                            {saving[type] ? 'Saving…' : img ? 'Replace' : 'Upload'}
                                        </Button>
                                    )}
                                </CldUploadWidget>
                                {img && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="destructive"
                                        onClick={handleDelete(type)}
                                        disabled={deleting[type]}
                                    >
                                        <FiTrash2 />
                                    </Button>
                                )}
                            </div>
                        </div>
                    )
                })}
            </CardContent>
        </Card>
    )
}

const BannerPage = () => {
    const [banners, setBanners] = useState({})
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        axios.get('/api/banner').then(res => {
            if (res.data.success) {
                const map = {}
                res.data.data.forEach(b => { map[b.slot] = b })
                setBanners(map)
            }
        }).catch(() => {
            showToast('error', 'Failed to load banners.')
        }).finally(() => setLoading(false))
    }, [])

    const handleSaved = (slot, type, imgData) => {
        setBanners(prev => ({
            ...prev,
            [slot]: { ...prev[slot], slot, [type]: imgData }
        }))
    }

    const handleDeleted = (slot, type) => {
        setBanners(prev => ({
            ...prev,
            [slot]: { ...prev[slot], [type]: { public_id: '', secure_url: '' } }
        }))
    }

    return (
        <div>
            <BreadCrumb breadcrumbData={breadcrumbData} />
            <div className="mb-4">
                <h2 className="text-2xl font-bold">Hero Banners</h2>
                <p className="text-sm text-muted-foreground mt-1">Upload desktop (web) and mobile images for each of the 3 banner slots.</p>
            </div>
            {loading
                ? <p className="text-muted-foreground">Loading…</p>
                : (
                    <div className="flex flex-col gap-6">
                        {SLOTS.map(slot => (
                            <BannerSlotCard
                                key={slot}
                                slot={slot}
                                data={banners[slot]}
                                onSaved={handleSaved}
                                onDeleted={handleDeleted}
                            />
                        ))}
                    </div>
                )
            }
        </div>
    )
}

export default BannerPage
