'use client'
import ButtonLoading from '@/components/Application/ButtonLoading'
import UserPanelLayout from '@/components/Application/Website/UserPanelLayout'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import useFetch from '@/hooks/useFetch'
import { zSchema } from '@/lib/zodSchema'
import { zodResolver } from '@hookform/resolvers/zod'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import Dropzone from 'react-dropzone'
import { Avatar, AvatarImage } from '@/components/ui/avatar'
import userIcon from '@/public/assets/images/user.png'
import { FaCamera } from 'react-icons/fa'
import { showToast } from '@/lib/showToast'
import axios from 'axios'
import { useDispatch, useSelector } from 'react-redux'
import { login } from '@/store/reducer/authReducer'

const Profile = () => {
    const dispatch = useDispatch()
    const auth = useSelector(store => store.authStore.auth)
    const { data: user } = useFetch('/api/profile/get')
    const [loading, setLoading] = useState(false)
    const [preview, setPreview] = useState()
    const [file, setFile] = useState()

    const formSchema = zSchema.pick({ name: true, phone: true, address: true })
    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: { name: '', phone: '', address: '' }
    })

    useEffect(() => {
        if (user?.success) {
            form.reset({ name: user.data?.name || '', phone: user.data?.phone || '', address: user.data?.address || '' })
            setPreview(user.data?.avatar?.url)
        }
    }, [user])

    const handleFileSelection = (files) => {
        const f = files[0]
        setPreview(URL.createObjectURL(f))
        setFile(f)
    }

    const updateProfile = async (values) => {
        setLoading(true)
        try {
            const formData = new FormData()
            if (file) formData.set('file', file)
            formData.set('name', values.name)
            formData.set('phone', values.phone)
            formData.set('address', values.address)
            const { data: res } = await axios.put('/api/profile/update', formData)
            if (!res.success) throw new Error(res.message)
            showToast('success', res.message)
            dispatch(login(res.data))
        } catch (error) {
            showToast('error', error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <UserPanelLayout>
            <h1 className='text-2xl font-bold text-gray-900 mb-6'>My Profile</h1>

            <div className='bg-white rounded-2xl border border-gray-100 overflow-hidden'>
                {/* Avatar section */}
                <div className='bg-gradient-to-r from-[oklch(0.25_0.08_25)] to-[oklch(0.35_0.10_25)] px-8 py-8 flex items-center gap-6'>
                    <Dropzone onDrop={handleFileSelection} accept={{ 'image/*': [] }}>
                        {({ getRootProps, getInputProps }) => (
                            <div {...getRootProps()} className='relative cursor-pointer group shrink-0'>
                                <input {...getInputProps()} />
                                <Avatar className='w-20 h-20 border-2 border-white/30'>
                                    <AvatarImage src={preview || userIcon.src} />
                                </Avatar>
                                <div className='absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity'>
                                    <FaCamera size={18} className='text-white' />
                                </div>
                            </div>
                        )}
                    </Dropzone>
                    <div className='text-white'>
                        <p className='font-bold text-lg'>{auth?.name}</p>
                        <p className='text-white/60 text-sm'>Click photo to change</p>
                    </div>
                </div>

                {/* Form */}
                <div className='p-8'>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(updateProfile)} className='space-y-5'>
                            <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
                                <FormField control={form.control} name='name' render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className='text-gray-700 font-medium'>Full Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder='Enter your name' className='rounded-xl border-gray-200 h-11' {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />

                                <FormField control={form.control} name='phone' render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className='text-gray-700 font-medium'>Phone Number</FormLabel>
                                        <FormControl>
                                            <Input type='number' placeholder='Enter phone number' className='rounded-xl border-gray-200 h-11' {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                            </div>

                            {/* Email (read-only for now) */}
                            <div>
                                <label className='text-sm font-medium text-gray-700 block mb-1.5'>Email Address</label>
                                <div className='flex gap-2'>
                                    <Input value={user?.data?.email || ''} disabled className='rounded-xl border-gray-200 h-11 bg-gray-50 text-gray-500 flex-1' />
                                    <span className='inline-flex items-center px-3 text-xs text-gray-400 bg-gray-50 border border-gray-200 rounded-xl'>Verified</span>
                                </div>
                                <p className='text-xs text-gray-400 mt-1'>Contact support to change your email address.</p>
                            </div>

                            <FormField control={form.control} name='address' render={({ field }) => (
                                <FormItem>
                                    <FormLabel className='text-gray-700 font-medium'>Delivery Address</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder='Enter your full address' className='rounded-xl border-gray-200 resize-none' rows={3} {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />

                            <ButtonLoading
                                loading={loading}
                                type='submit'
                                text='Save Changes'
                                className='px-8 h-11 rounded-xl bg-primary text-white font-semibold hover:opacity-90 transition-opacity'
                            />
                        </form>
                    </Form>
                </div>
            </div>
        </UserPanelLayout>
    )
}

export default Profile
