'use client'
import BreadCrumb from '@/components/Application/Admin/BreadCrumb'
import { SUPERADMIN_BANNER, SUPERADMIN_DASHBOARD } from '@/routes/SuperAdminRoute'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { showToast } from '@/lib/showToast'
import axios from 'axios'
import { CldUploadWidget } from 'next-cloudinary'
import { useEffect, useState } from 'react'
import { FiUpload, FiTrash2 } from 'react-icons/fi'
import Image from 'next/image'

const breadcrumbData = [
    { href: SUPERADMIN_DASHBOARD, label: 'Home' },
    { href: SUPERADMIN_BANNER, label: 'Banners' },
]

const SLOTS = [1, 2, 3]
const TYPES = ['desktop', 'mobile']
const SLOT_HINT = {
    1: 'First slide of the homepage hero carousel',
    2: 'Second slide of the homepage hero carousel',
    3: 'Third slide of the homepage hero carousel',
}
const MIN_WIDTH = { desktop: 1200, mobile: 600 }

const BannerSlotCard = ({ slot, data, onSaved, onDeleted }) => {
    const [saving, setSaving] = useState({ desktop: false, mobile: false })
    const [deleting, setDeleting] = useState({ desktop: false, mobile: false })
    const [confirmDelete, setConfirmDelete] = useState({ desktop: false, mobile: false })

    const handleUpload = (type) => async (result) => {
        if (result.event !== 'success') return
        const info = result.info
        setSaving(s => ({ ...s, [type]: true }))
        try {
            const { data: res } = await axios.post('/api/superadmin/banner/save', {
                slot,
                type,
                public_id: info.public_id,
            })
            if (!res.success) throw new Error(res.message)
            showToast('success', `Banner ${slot} ${type} saved.`)
            onSaved(slot, type, { secure_url: res.data?.[type]?.secure_url || info.secure_url })
        } catch (err) {
            showToast('error', err.message)
        } finally {
            setSaving(s => ({ ...s, [type]: false }))
        }
    }

    const handleDelete = (type) => async () => {
        // two-step inline confirm — first click arms, second click deletes
        if (!confirmDelete[type]) {
            setConfirmDelete(c => ({ ...c, [type]: true }))
            setTimeout(() => setConfirmDelete(c => ({ ...c, [type]: false })), 4000)
            return
        }
        setConfirmDelete(c => ({ ...c, [type]: false }))
        setDeleting(d => ({ ...d, [type]: true }))
        try {
            const { data: res } = await axios.post('/api/superadmin/banner/delete', { slot, type })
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
                <p className="text-xs text-muted-foreground">{SLOT_HINT[slot]}</p>
            </CardHeader>
            <CardContent className="p-4 grid md:grid-cols-2 grid-cols-1 gap-6">
                {TYPES.map(type => {
                    const img = data?.[type]?.secure_url
                    return (
                        <div key={type} className="flex flex-col gap-3">
                            <p className="text-sm font-medium capitalize text-muted-foreground">
                                {type} <span className="font-normal text-xs">
                                    · renders at {type === 'desktop' ? '16:5' : '4:5'} · min {MIN_WIDTH[type]}px wide, JPG/PNG/WebP, ≤ 5 MB
                                </span>
                            </p>
                            {/* preview box matches the exact ratio the storefront hero uses */}
                            <div className={`border rounded-md overflow-hidden bg-gray-50 flex items-center justify-center relative ${type === 'desktop' ? 'aspect-[16/5]' : 'aspect-[4/5] max-w-[220px]'}`}>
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
                                    options={{
                                        multiple: false,
                                        sources: ['local', 'url'],
                                        maxFiles: 1,
                                        clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
                                        maxImageFileSize: 5_000_000,
                                        minImageWidth: MIN_WIDTH[type],
                                    }}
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
                                        variant={confirmDelete[type] ? 'destructive' : 'outline'}
                                        onClick={handleDelete(type)}
                                        disabled={deleting[type]}
                                        className={confirmDelete[type] ? '' : 'text-red-500'}
                                    >
                                        {deleting[type]
                                            ? '…'
                                            : confirmDelete[type]
                                                ? 'Confirm'
                                                : <FiTrash2 />}
                                    </Button>
                                )}
                            </div>
                            {img && (
                                <a
                                    href={img}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={img}
                                    className="text-[11px] text-blue-600 hover:underline break-all line-clamp-1"
                                >
                                    {img}
                                </a>
                            )}
                        </div>
                    )
                })}
            </CardContent>
        </Card>
    )
}

const AD_TYPE_HINT = {
    desktop: 'renders at ~100:27 (wide strip) · min 1200px wide',
    mobile: 'renders at 4:3 · min 600px wide',
}
const AD_MIN_WIDTH = { desktop: 1200, mobile: 600 }

const AdvertisementCard = () => {
    const [ad, setAd] = useState(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState({ desktop: false, mobile: false })
    const [deleting, setDeleting] = useState({ desktop: false, mobile: false })
    const [confirmDelete, setConfirmDelete] = useState({ desktop: false, mobile: false })
    const [href, setHref] = useState('/shop')
    const [savingHref, setSavingHref] = useState(false)

    useEffect(() => {
        axios.get('/api/ad-banner')
            .then(res => {
                if (res.data.success) {
                    setAd(res.data.data)
                    setHref(res.data.data.href || '/shop')
                }
            })
            .catch(() => showToast('error', 'Failed to load advertisement banner.'))
            .finally(() => setLoading(false))
    }, [])

    const handleUpload = (type) => async (result) => {
        if (result.event !== 'success') return
        setSaving(s => ({ ...s, [type]: true }))
        try {
            const { data: res } = await axios.post('/api/superadmin/ad-banner/save', {
                type,
                public_id: result.info.public_id,
            })
            if (!res.success) throw new Error(res.message)
            showToast('success', `Advertisement ${type} saved.`)
            setAd(a => ({ ...(a || {}), [type]: { secure_url: res.data?.[type]?.secure_url || result.info.secure_url } }))
        } catch (err) {
            showToast('error', err.message)
        } finally {
            setSaving(s => ({ ...s, [type]: false }))
        }
    }

    const handleDelete = (type) => async () => {
        if (!confirmDelete[type]) {
            setConfirmDelete(c => ({ ...c, [type]: true }))
            setTimeout(() => setConfirmDelete(c => ({ ...c, [type]: false })), 4000)
            return
        }
        setConfirmDelete(c => ({ ...c, [type]: false }))
        setDeleting(d => ({ ...d, [type]: true }))
        try {
            const { data: res } = await axios.post('/api/superadmin/ad-banner/delete', { type })
            if (!res.success) throw new Error(res.message)
            showToast('success', `Advertisement ${type} removed.`)
            setAd(a => ({ ...(a || {}), [type]: { public_id: '', secure_url: '' } }))
        } catch (err) {
            showToast('error', err.message)
        } finally {
            setDeleting(d => ({ ...d, [type]: false }))
        }
    }

    const saveHref = async () => {
        setSavingHref(true)
        try {
            const { data: res } = await axios.post('/api/superadmin/ad-banner/save', { href })
            if (!res.success) throw new Error(res.message)
            showToast('success', 'Advertisement link saved.')
        } catch (err) {
            showToast('error', err.message)
        } finally {
            setSavingHref(false)
        }
    }

    return (
        <Card className="rounded shadow-sm">
            <CardHeader className="border-b px-4 pt-3 pb-2">
                <h4 className="text-lg font-semibold">Advertisement</h4>
                <p className="text-xs text-muted-foreground">Single promo banner on the homepage, directly below &ldquo;Steal the Deal&rdquo;. Until an image is uploaded the storefront shows the built-in fallback block.</p>
            </CardHeader>
            <CardContent className="p-4 flex flex-col gap-6">
                {loading
                    ? <p className="text-muted-foreground text-sm">Loading…</p>
                    : <>
                        <div className="grid md:grid-cols-2 grid-cols-1 gap-6">
                            {TYPES.map(type => {
                                const img = ad?.[type]?.secure_url
                                return (
                                    <div key={type} className="flex flex-col gap-3">
                                        <p className="text-sm font-medium capitalize text-muted-foreground">
                                            {type} <span className="font-normal text-xs">· {AD_TYPE_HINT[type]} · JPG/PNG/WebP, ≤ 5 MB</span>
                                        </p>
                                        <div className={`border rounded-md overflow-hidden bg-gray-50 flex items-center justify-center relative ${type === 'desktop' ? 'aspect-[100/27]' : 'aspect-[4/3] max-w-[280px]'}`}>
                                            {img
                                                ? <Image src={img} alt={`Advertisement ${type}`} fill className="object-cover" />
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
                                                options={{
                                                    multiple: false,
                                                    sources: ['local', 'url'],
                                                    maxFiles: 1,
                                                    clientAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
                                                    maxImageFileSize: 5_000_000,
                                                    minImageWidth: AD_MIN_WIDTH[type],
                                                }}
                                            >
                                                {({ open }) => (
                                                    <Button type="button" size="sm" onClick={() => open()} disabled={saving[type]} className="flex-1">
                                                        <FiUpload className="mr-1" />
                                                        {saving[type] ? 'Saving…' : img ? 'Replace' : 'Upload'}
                                                    </Button>
                                                )}
                                            </CldUploadWidget>
                                            {img && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant={confirmDelete[type] ? 'destructive' : 'outline'}
                                                    onClick={handleDelete(type)}
                                                    disabled={deleting[type]}
                                                    className={confirmDelete[type] ? '' : 'text-red-500'}
                                                >
                                                    {deleting[type] ? '…' : confirmDelete[type] ? 'Confirm' : <FiTrash2 />}
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                        <div className="flex flex-col gap-2 max-w-md">
                            <label className="text-sm font-medium text-muted-foreground">Click-through link</label>
                            <div className="flex gap-2">
                                <input
                                    value={href}
                                    onChange={e => setHref(e.target.value)}
                                    placeholder="/shop or https://…"
                                    className="flex-1 border rounded-md px-3 py-1.5 text-sm bg-background"
                                />
                                <Button type="button" size="sm" onClick={saveHref} disabled={savingHref}>
                                    {savingHref ? 'Saving…' : 'Save link'}
                                </Button>
                            </div>
                        </div>
                    </>
                }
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
                        <div className="mt-2">
                            <h2 className="text-2xl font-bold">Advertisement Banner</h2>
                            <p className="text-sm text-muted-foreground mt-1 mb-4">Promo banner shown on the homepage below &ldquo;Steal the Deal&rdquo;.</p>
                            <AdvertisementCard />
                        </div>
                    </div>
                )
            }
        </div>
    )
}

export default BannerPage
