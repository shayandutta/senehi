'use client'
import { Card, CardContent } from '@/components/ui/card'
import React, { useState } from 'react'
import Image from 'next/image'
import { zodResolver } from "@hookform/resolvers/zod"
import { zSchema } from '@/lib/zodSchema'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useForm } from 'react-hook-form'
import ButtonLoading from '@/components/Application/ButtonLoading'
import { z } from 'zod'
import { FaRegEyeSlash } from "react-icons/fa";
import { FaRegEye } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import { signIn } from "next-auth/react";
import Link from 'next/link'
import { USER_DASHBOARD, WEBSITE_REGISTER, WEBSITE_REGISTER_VENDOR, WEBSITE_RESETPASSWORD } from '@/routes/WebsiteRoute'
import axios from 'axios'
import { showToast } from '@/lib/showToast'
import OTPVerification from '@/components/Application/OTPVerification'
import { useDispatch } from 'react-redux'
import { login } from '@/store/reducer/authReducer'
import { useRouter, useSearchParams } from 'next/navigation'
import { ADMIN_DASHBOARD } from '@/routes/AdminPanelRoute'
import { VENDOR_DASHBOARD } from '@/routes/VendorPanelRoute'
import { SUPERADMIN_DASHBOARD } from '@/routes/SuperAdminRoute'

function getDashboardByRole(role) {
    if (role === 'superadmin') return SUPERADMIN_DASHBOARD
    if (role === 'vendor') return VENDOR_DASHBOARD
    if (role === 'admin') return ADMIN_DASHBOARD
    return USER_DASHBOARD
}
const LoginPage = () => {
    const dispatch = useDispatch()
    const searchParams = useSearchParams()
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [otpVerificationLoading, setOtpVerificationLoading] = useState(false)
    const [isTypePassword, setIsTypePassword] = useState(true)
    const [otpEmail, setOtpEmail] = useState()

    const googleError = searchParams.get('error')
    React.useEffect(() => {
        if (googleError === 'AdminGoogleBlocked') {
            showToast('error', 'Admin/vendor accounts must use password login.')
        }
    }, [googleError])
    const formSchema = zSchema.pick({
        email: true
    }).extend({
        password: z.string().min('3', 'Password field is required.')
    })

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })

    const handleLoginSubmit = async (values) => {
        try {
            setLoading(true)
            const { data: loginResponse } = await axios.post('/api/auth/login', values)
            if (!loginResponse.success) {
                throw new Error(loginResponse.message)
            }

            setOtpEmail(values.email)
            form.reset()
            showToast('success', loginResponse.message)
        } catch (error) {
            showToast('error', error.message)
        } finally {
            setLoading(false)
        }
    }


    // otp verification  
    const handleOtpVerification = async (values) => {
        try {
            setOtpVerificationLoading(true)
            const { data: otpResponse } = await axios.post('/api/auth/verify-otp', values)
            if (!otpResponse.success) {
                throw new Error(otpResponse.message)
            }
            setOtpEmail('')
            showToast('success', otpResponse.message)

            dispatch(login(otpResponse.data))

            if (searchParams.has('callback')) {
                router.push(searchParams.get('callback'))
            } else {
                router.push(getDashboardByRole(otpResponse.data.role))
            }

        } catch (error) {
            showToast('error', error.message)
        } finally {
            setOtpVerificationLoading(false)
        }
    }

    return (
        <Card className="w-[400px]">
            <CardContent>
                <div className='flex justify-center'>
                    <Image src='/assets/senehi/main%20logo.png' width={160} height={60} alt='Senehi' className='max-w-[160px] h-auto' />
                </div>

                {!otpEmail
                    ?
                    <>
                        <div className='text-center'>
                            <h1 className='text-3xl font-bold'>Login Into Account</h1>
                            <p>Login into your account by filling out the form below.</p>
                        </div>
                        <div className='mt-5'>
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(handleLoginSubmit)} >
                                    <div className='mb-5'>
                                        <FormField
                                            control={form.control}
                                            name="email"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Email</FormLabel>
                                                    <FormControl>
                                                        <Input type="email" placeholder="example@gmail.com" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className='mb-5'>
                                        <FormField
                                            control={form.control}
                                            name="password"
                                            render={({ field }) => (
                                                <FormItem className="relative">
                                                    <FormLabel>Password</FormLabel>
                                                    <FormControl>
                                                        <Input type={isTypePassword ? 'password' : 'text'} placeholder="***********" {...field} />
                                                    </FormControl>
                                                    <button className='absolute top-1/2 right-2 cursor-pointer' type='button' onClick={() => setIsTypePassword(!isTypePassword)}>
                                                        {isTypePassword ?
                                                            <FaRegEyeSlash />
                                                            :
                                                            <FaRegEye />
                                                        }
                                                    </button>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>
                                    <div className='mb-3'>
                                        <ButtonLoading loading={loading} type="submit" text="Login" className="w-full cursor-pointer" />
                                    </div>
                                    <div className='flex items-center my-4 gap-3'>
                                        <div className='flex-1 h-px bg-border' />
                                        <span className='text-xs text-muted-foreground'>or</span>
                                        <div className='flex-1 h-px bg-border' />
                                    </div>
                                    <div className='mb-3'>
                                        <button
                                            type='button'
                                            onClick={() => signIn('google', { callbackUrl: '/api/auth/google-bridge' })}
                                            className='w-full flex items-center justify-center gap-2 border border-border rounded-md py-2 px-4 text-sm font-medium hover:bg-accent transition cursor-pointer'
                                        >
                                            <FcGoogle size={18} />
                                            Continue with Google
                                        </button>
                                    </div>
                                    <div className='text-center'>
                                        <div className='flex justify-center items-center gap-1'>
                                            <p>Don't have account?</p>
                                            <Link href={WEBSITE_REGISTER} className='text-primary underline'>Create account!</Link>
                                        </div>
                                        <div className='mt-2'>
                                            <Link href={WEBSITE_RESETPASSWORD} className='text-primary underline'>Forgot password?</Link>
                                        </div>
                                        <div className='mt-3 pt-3 border-t'>
                                            <p className='text-sm text-muted-foreground'>Want to sell on our platform?</p>
                                            <Link href={WEBSITE_REGISTER_VENDOR} className='text-primary underline text-sm font-medium'>Become a Vendor →</Link>
                                        </div>
                                    </div>
                                </form>
                            </Form>
                        </div>
                    </>
                    :
                    <OTPVerification email={otpEmail} onSubmit={handleOtpVerification} loading={otpVerificationLoading} />
                }


            </CardContent>
        </Card>
    )
}

export default LoginPage