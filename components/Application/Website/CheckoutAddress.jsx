'use client'
import React, { useEffect, useState, useCallback } from 'react'
import axios from 'axios'
import { showToast } from '@/lib/showToast'
import { Button } from '@/components/ui/button'
import { LuMapPin, LuPlus, LuPencil, LuTrash2, LuLoaderCircle, LuCrosshair } from 'react-icons/lu'

const EMPTY = {
    fullName: '', phone: '', houseNo: '', area: '', landmark: '',
    city: '', state: '', pincode: '', country: 'India', label: 'Home', lat: null, lng: null,
}

const REQUIRED = ['fullName', 'phone', 'houseNo', 'area', 'landmark', 'city', 'state', 'pincode']
const LABELS = {
    fullName: 'Full name', phone: 'Phone number', houseNo: 'Flat / House no. / Building',
    area: 'Area / Street / Locality', landmark: 'Landmark', city: 'City / District / Town',
    state: 'State', pincode: 'Pincode',
}

const fmt = (a) => [a.houseNo, a.area, a.landmark && `near ${a.landmark}`, a.city, a.state, a.pincode]
    .filter(Boolean).join(', ')

const AddressForm = ({ initial, onCancel, onSaved }) => {
    const [form, setForm] = useState(initial || EMPTY)
    const [errors, setErrors] = useState({})
    const [saving, setSaving] = useState(false)
    const [locating, setLocating] = useState(false)

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const useMyLocation = () => {
        if (!navigator.geolocation) return showToast('error', 'Geolocation is not supported by this browser.')
        setLocating(true)
        navigator.geolocation.getCurrentPosition(async (pos) => {
            const { latitude, longitude } = pos.coords
            try {
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
                    { headers: { 'Accept': 'application/json' } }
                )
                const data = await res.json()
                const a = data.address || {}
                setForm(f => ({
                    ...f,
                    area: [a.road, a.neighbourhood, a.suburb].filter(Boolean).join(', ') || f.area,
                    city: a.city || a.town || a.village || a.county || f.city,
                    state: a.state || f.state,
                    pincode: a.postcode || f.pincode,
                    country: a.country || f.country,
                    lat: latitude, lng: longitude,
                }))
                showToast('success', 'Location detected — please add your flat/house no. and a landmark.')
            } catch {
                setForm(f => ({ ...f, lat: latitude, lng: longitude }))
                showToast('error', 'Could not look up the address — coordinates saved, fill the rest manually.')
            } finally {
                setLocating(false)
            }
        }, (err) => {
            setLocating(false)
            showToast('error', err.code === 1 ? 'Location permission denied.' : 'Could not get your location.')
        }, { enableHighAccuracy: true, timeout: 10000 })
    }

    const submit = async (e) => {
        e.preventDefault()
        const errs = {}
        REQUIRED.forEach(k => { if (!String(form[k] || '').trim()) errs[k] = `${LABELS[k]} is required.` })
        if (form.pincode && !/^\d{4,10}$/.test(form.pincode.trim())) errs.pincode = 'Enter a valid pincode.'
        if (form.phone && !/^\d{7,15}$/.test(form.phone.replace(/\D/g, ''))) errs.phone = 'Enter a valid phone number.'
        setErrors(errs)
        if (Object.keys(errs).length) return

        setSaving(true)
        try {
            const body = { ...form }
            const { data } = initial?._id
                ? await axios.put(`/api/address/${initial._id}`, body)
                : await axios.post('/api/address', body)
            if (!data.success) throw new Error(data.message)
            showToast('success', data.message)
            onSaved(data.data)
        } catch (err) {
            showToast('error', err.message)
        } finally {
            setSaving(false)
        }
    }

    const field = (k, extra = {}) => (
        <div>
            <label className="text-xs font-medium text-gray-600">{LABELS[k]}<span className="text-red-500">*</span></label>
            <input
                value={form[k] || ''}
                onChange={e => set(k, e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:outline-none focus:border-primary"
                {...extra}
            />
            {errors[k] && <p className="text-xs text-red-500 mt-1">{errors[k]}</p>}
        </div>
    )

    return (
        <form onSubmit={submit} className="border rounded-lg p-4 space-y-3 bg-white">
            <button type="button" onClick={useMyLocation} disabled={locating}
                className="flex items-center gap-2 text-sm text-primary font-medium border border-primary/40 rounded px-3 py-2 hover:bg-primary/5 disabled:opacity-60">
                {locating ? <LuLoaderCircle size={15} className="animate-spin" /> : <LuCrosshair size={15} />}
                {locating ? 'Detecting your location…' : 'Use my current location'}
            </button>

            <div className="grid sm:grid-cols-2 gap-3">
                {field('fullName')}
                {field('phone', { inputMode: 'numeric' })}
                {field('houseNo')}
                {field('area')}
                {field('landmark')}
                {field('city')}
                {field('state')}
                {field('pincode', { inputMode: 'numeric' })}
            </div>

            <div>
                <label className="text-xs font-medium text-gray-600">Save as</label>
                <div className="flex gap-2 mt-1">
                    {['Home', 'Work', 'Other'].map(l => (
                        <button key={l} type="button" onClick={() => set('label', l)}
                            className={`text-xs px-3 py-1.5 rounded-full border ${form.label === l ? 'bg-primary text-white border-primary' : 'border-gray-300'}`}>
                            {l}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex gap-2 pt-1">
                <Button type="submit" disabled={saving} className="bg-black text-white hover:bg-black/90">
                    {saving ? 'Saving…' : initial?._id ? 'Update address' : 'Save address'}
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            </div>
        </form>
    )
}

const CheckoutAddress = ({ value, onChange }) => {
    const [addresses, setAddresses] = useState([])
    const [loading, setLoading] = useState(true)
    const [mode, setMode] = useState(null) // null | 'new' | editId

    const load = useCallback(async (selectId) => {
        setLoading(true)
        try {
            const { data } = await axios.get('/api/address')
            const list = data.success ? data.data : []
            setAddresses(list)
            const pick = list.find(a => a._id === selectId) || list.find(a => a._id === value?._id) || list.find(a => a.isDefault) || list[0] || null
            onChange(pick || null)
            setMode(list.length ? null : 'new')
        } catch {
            setAddresses([])
        } finally {
            setLoading(false)
        }
    }, [onChange, value?._id])

    useEffect(() => { load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

    const remove = async (id) => {
        if (!confirm('Remove this address?')) return
        try {
            const { data } = await axios.delete(`/api/address/${id}`)
            if (!data.success) throw new Error(data.message)
            showToast('success', 'Address removed.')
            load()
        } catch (err) { showToast('error', err.message) }
    }

    const setDefault = async (id) => {
        try {
            await axios.put(`/api/address/${id}`, { setDefault: true })
            load(id)
        } catch (err) { showToast('error', err.message) }
    }

    if (loading) return <div className="h-40 border rounded-lg bg-gray-50 animate-pulse" />

    if (mode === 'new') {
        return (
            <div className="space-y-3">
                {addresses.length > 0 && (
                    <button onClick={() => setMode(null)} className="text-sm text-primary hover:underline">← Back to saved addresses</button>
                )}
                <AddressForm
                    onCancel={() => setMode(addresses.length ? null : 'new')}
                    onSaved={(a) => load(a._id)}
                />
            </div>
        )
    }

    return (
        <div className="space-y-3">
            {addresses.map(a => {
                const editing = mode === a._id
                if (editing) {
                    return <AddressForm key={a._id} initial={{
                        _id: a._id, fullName: a.name, phone: a.phone, houseNo: a.houseNo, area: a.area,
                        landmark: a.landmark, city: a.city, state: a.state, pincode: a.pincode,
                        country: a.country, label: a.label, lat: a.lat, lng: a.lng,
                    }} onCancel={() => setMode(null)} onSaved={(x) => load(x._id)} />
                }
                const selected = value?._id === a._id
                return (
                    <label key={a._id}
                        className={`flex gap-3 border rounded-lg p-4 cursor-pointer transition-colors ${selected ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="radio" name="address" checked={selected} onChange={() => onChange(a)} className="mt-1 accent-primary" />
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-sm">{a.name}</span>
                                <span className="text-[10px] uppercase tracking-wide bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{a.label}</span>
                                {a.isDefault && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-semibold">Default</span>}
                            </div>
                            <p className="text-sm text-gray-700 mt-1 leading-relaxed">{fmt(a)}</p>
                            <p className="text-xs text-gray-500 mt-1">Phone: {a.phone}</p>
                            <div className="flex gap-3 mt-2 text-xs">
                                <button type="button" onClick={(e) => { e.preventDefault(); setMode(a._id) }} className="text-primary hover:underline flex items-center gap-1"><LuPencil size={12} /> Edit</button>
                                {!a.isDefault && <button type="button" onClick={(e) => { e.preventDefault(); setDefault(a._id) }} className="text-primary hover:underline">Set default</button>}
                                <button type="button" onClick={(e) => { e.preventDefault(); remove(a._id) }} className="text-red-500 hover:underline flex items-center gap-1"><LuTrash2 size={12} /> Remove</button>
                            </div>
                        </div>
                    </label>
                )
            })}

            <button type="button" onClick={() => setMode('new')}
                className="w-full border border-dashed border-gray-300 rounded-lg py-3 text-sm text-primary font-medium hover:bg-primary/5 flex items-center justify-center gap-2">
                <LuPlus size={15} /> Add a new address
            </button>
        </div>
    )
}

export default CheckoutAddress
