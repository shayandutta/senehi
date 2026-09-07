'use client'
import { Card, CardContent } from '@/components/ui/card'
import React, { useState } from 'react'
import Image from 'next/image'
import { useForm } from 'react-hook-form'
import {
    Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import ButtonLoading from '@/components/Application/ButtonLoading'
import { FaRegEyeSlash, FaStore } from "react-icons/fa"
import { FaRegEye } from "react-icons/fa6"
import Link from 'next/link'
import axios from 'axios'
import { showToast } from '@/lib/showToast'
import { useDispatch } from 'react-redux'
import { login } from '@/store/reducer/authReducer'
import { useRouter } from 'next/navigation'
import { VENDOR_DASHBOARD } from '@/routes/VendorPanelRoute'
import { WEBSITE_LOGIN } from '@/routes/WebsiteRoute'

const RegisterVendorPage = () => {
    const dispatch = useDispatch()
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [registered, setRegistered] = useState(false)

    const form = useForm({
        defaultValues: {
            name: '',
            email: '',
            password: '',
            storeName: '',
            storeSlug: '',
            storeDescription: '',
            contactPhone: '',
            address: '',
        }
    })

    const handleStoreNameChange = (e) => {
        const val = e.target.value
        form.setValue('storeName', val)
        const slug = val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
        form.setValue('storeSlug', slug)
    }

    const handleSubmit = async (values) => {
        try {
            setLoading(true)
            const { data } = await axios.post('/api/vendor/register', values)
            if (!data.success) throw new Error(data.message)

            dispatch(login({ role: 'vendor', name: values.name }))
            showToast('success', data.message)
            setRegistered(true)
        } catch (error) {
            showToast('error', error.response?.data?.message || error.message)
        } finally {
            setLoading(false)
        }
    }

    if (registered) {
        return (
            <Card className="w-[460px]">
                <CardContent className="text-center py-8">
                    <div className="flex justify-center mb-4">
                        <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                            <FaStore size={28} className="text-amber-600" />
                        </div>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Application Submitted!</h2>
                    <p className="text-muted-foreground mb-6">
                        Your vendor application is under review. Our team will verify your details and approve your store within 24–48 hours. You'll be notified via email.
                    </p>
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800 mb-6">
                        <strong>What happens next?</strong>
                        <ul className="mt-2 space-y-1 text-left list-disc list-inside">
                            <li>Admin reviews your application</li>
                            <li>You receive approval notification by email</li>
                            <li>Log in to access your vendor dashboard</li>
                        </ul>
                    </div>
                    <Link href={WEBSITE_LOGIN} className="text-primary underline text-sm">
                        Back to Login
                    </Link>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="w-[460px]">
            <CardContent>
                <div className='flex justify-center mb-2'>
                    <Link href="/"><Image src='/assets/senehi/main%20logo.png' width={140} height={56} alt='Logo' className='max-w-[140px] h-auto' /></Link>
                </div>
                <div className='text-center mb-5'>
                    <h1 className='text-2xl font-bold'>Become a Vendor</h1>
                    <p className='text-muted-foreground text-sm'>Set up your store and start selling</p>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className='space-y-4'>

                        <div className='grid grid-cols-2 gap-3'>
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Your Name *</FormLabel>
                                    <FormControl><Input placeholder="Full name" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="email" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email *</FormLabel>
                                    <FormControl><Input type="email" placeholder="you@example.com" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>

                        <FormField control={form.control} name="password" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Password *</FormLabel>
                                <FormControl>
                                    <div className='relative'>
                                        <Input type={showPassword ? 'text' : 'password'} placeholder="Min 8 characters" {...field} />
                                        <button type='button' className='absolute top-1/2 -translate-y-1/2 right-3' onClick={() => setShowPassword(!showPassword)}>
                                            {showPassword ? <FaRegEyeSlash /> : <FaRegEye />}
                                        </button>
                                    </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />

                        <div className='border-t pt-4'>
                            <p className='text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3'>Store Details</p>
                            <div className='space-y-3'>
                                <FormField control={form.control} name="storeName" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Store Name *</FormLabel>
                                        <FormControl>
                                            <Input placeholder="My Awesome Store" {...field} onChange={handleStoreNameChange} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name="storeSlug" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Store URL Slug *</FormLabel>
                                        <FormControl>
                                            <div className='flex items-center border rounded-md overflow-hidden'>
                                                <span className='px-3 py-2 bg-muted text-muted-foreground text-sm border-r'>/store/</span>
                                                <Input className='border-0 rounded-none focus-visible:ring-0' placeholder="my-store" {...field} />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name="storeDescription" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Store Description</FormLabel>
                                        <FormControl><Textarea placeholder="Tell customers about your store..." rows={2} {...field} /></FormControl>
                                    </FormItem>
                                )} />
                                <div className='grid grid-cols-2 gap-3'>
                                    <FormField control={form.control} name="contactPhone" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Phone</FormLabel>
                                            <FormControl><Input placeholder="+91 98765 43210" {...field} /></FormControl>
                                        </FormItem>
                                    )} />
                                    <FormField control={form.control} name="address" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>City / State</FormLabel>
                                            <FormControl><Input placeholder="Mumbai, Maharashtra" {...field} /></FormControl>
                                        </FormItem>
                                    )} />
                                </div>
                            </div>
                        </div>

                        <ButtonLoading loading={loading} type="submit" text="Submit Application" className="w-full" />

                        <p className='text-center text-sm text-muted-foreground'>
                            Already have an account?{' '}
                            <Link href={WEBSITE_LOGIN} className='text-primary underline'>Login</Link>
                        </p>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}

export default RegisterVendorPage
