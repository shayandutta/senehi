'use client'
import React, { useState } from 'react'
import { IoMdClose } from 'react-icons/io'
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa'
import { FcGoogle } from 'react-icons/fc'
import { signIn } from 'next-auth/react'
import axios from 'axios'
import { showToast } from '@/lib/showToast'
import { useDispatch } from 'react-redux'
import { login } from '@/store/reducer/authReducer'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { USER_DASHBOARD, WEBSITE_REGISTER, WEBSITE_RESETPASSWORD } from '@/routes/WebsiteRoute'
import OTPVerification from '@/components/Application/OTPVerification'

const LoginModal = ({ isOpen, onClose, message }) => {
    const dispatch = useDispatch()
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [otpLoading, setOtpLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [otpEmail, setOtpEmail] = useState('')
    const [form, setForm] = useState({ email: '', password: '' })

    if (!isOpen) return null

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            setLoading(true)
            const { data } = await axios.post('/api/auth/login', form)
            if (!data.success) throw new Error(data.message)
            setOtpEmail(form.email)
            setForm({ email: '', password: '' })
            showToast('success', data.message)
        } catch (error) {
            showToast('error', error.message)
        } finally {
            setLoading(false)
        }
    }

    const handleOtpVerification = async (values) => {
        try {
            setOtpLoading(true)
            const { data } = await axios.post('/api/auth/verify-otp', values)
            if (!data.success) throw new Error(data.message)
            setOtpEmail('')
            dispatch(login(data.data))
            showToast('success', data.message)
            onClose()
            router.push(USER_DASHBOARD)
        } catch (error) {
            showToast('error', error.message)
        } finally {
            setOtpLoading(false)
        }
    }

    return (
        <div className='fixed inset-0 z-[100] flex items-center justify-center p-4'>
            <div className='absolute inset-0 bg-black/60 backdrop-blur-sm' onClick={onClose} />
            <div className='relative bg-white shadow-2xl w-full max-w-sm rounded-2xl overflow-hidden'>

                <button
                    onClick={onClose}
                    className='absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-700 transition-colors'
                >
                    <IoMdClose size={20} />
                </button>

                <div className='px-8 pt-8 pb-7'>
                    {/* Logo */}
                    <div className='flex justify-center mb-5'>
                        <Link href="/" onClick={onClose}><Image src='/assets/senehi/main%20logo.png' width={160} height={60} alt='Senehi' className='max-w-[140px] h-auto' /></Link>
                    </div>

                    {otpEmail ? (
                        <OTPVerification
                            email={otpEmail}
                            loading={otpLoading}
                            onSubmit={handleOtpVerification}
                        />
                    ) : (
                        <>
                            <div className='text-center mb-5'>
                                <h2 className='text-2xl font-bold text-gray-900'>Login Into Account</h2>
                                <p className='text-sm text-gray-500 mt-1'>
                                    {message || 'Sign in to continue'}
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className='space-y-4'>
                                <div>
                                    <label className='text-sm font-medium text-gray-700 block mb-1'>Email</label>
                                    <input
                                        type='email'
                                        required
                                        value={form.email}
                                        onChange={e => setForm({ ...form, email: e.target.value })}
                                        placeholder='example@gmail.com'
                                        className='w-full border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary rounded'
                                    />
                                </div>
                                <div>
                                    <label className='text-sm font-medium text-gray-700 block mb-1'>Password</label>
                                    <div className='relative'>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            required
                                            value={form.password}
                                            onChange={e => setForm({ ...form, password: e.target.value })}
                                            placeholder='***********'
                                            className='w-full border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary rounded pr-10'
                                        />
                                        <button type='button' className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400' onClick={() => setShowPassword(!showPassword)}>
                                            {showPassword ? <FaRegEyeSlash size={15} /> : <FaRegEye size={15} />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type='submit'
                                    disabled={loading}
                                    className='w-full bg-primary text-white font-semibold py-2.5 hover:bg-primary/90 transition-colors disabled:opacity-60 text-sm rounded'
                                >
                                    {loading ? 'Signing in...' : 'Login'}
                                </button>

                                <div className='flex items-center gap-3 py-1'>
                                    <div className='flex-1 h-px bg-gray-200' />
                                    <span className='text-xs text-gray-400'>or</span>
                                    <div className='flex-1 h-px bg-gray-200' />
                                </div>

                                <button
                                    type='button'
                                    onClick={() => signIn('google', { callbackUrl: '/api/auth/google-bridge' })}
                                    className='w-full flex items-center justify-center gap-2 border border-gray-300 rounded py-2.5 px-4 text-sm font-medium hover:bg-gray-50 transition-colors cursor-pointer'
                                >
                                    <FcGoogle size={18} />
                                    Continue with Google
                                </button>

                                <div className='text-center space-y-1.5'>
                                    <p className='text-sm text-gray-500'>
                                        Don't have an account?{' '}
                                        <Link href={WEBSITE_REGISTER} onClick={onClose} className='text-primary underline font-medium'>
                                            Create account!
                                        </Link>
                                    </p>
                                    <Link href={WEBSITE_RESETPASSWORD} onClick={onClose} className='block text-sm text-primary underline'>
                                        Forgot password?
                                    </Link>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default LoginModal
