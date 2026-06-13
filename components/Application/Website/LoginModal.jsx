'use client'
import React, { useState } from 'react'
import { IoMdClose } from 'react-icons/io'
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa'
import axios from 'axios'
import { showToast } from '@/lib/showToast'
import { useDispatch } from 'react-redux'
import { login } from '@/store/reducer/authReducer'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { USER_DASHBOARD, WEBSITE_REGISTER, WEBSITE_RESETPASSWORD } from '@/routes/WebsiteRoute'
import OTPVerification from '@/components/Application/OTPVerification'

const LoginModal = ({ isOpen, onClose }) => {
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
            <div className='relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden'>
                {/* Header */}
                <div className='bg-primary px-6 py-5 text-white'>
                    <div className='flex justify-between items-center'>
                        <div>
                            <h2 className='text-xl font-bold'>Welcome Back</h2>
                            <p className='text-xs text-white/70 mt-0.5'>Sign in to your account</p>
                        </div>
                        <button onClick={onClose} className='hover:bg-white/20 p-1.5 rounded-full transition-colors'>
                            <IoMdClose size={20} />
                        </button>
                    </div>
                </div>

                <div className='px-6 py-6'>
                    {otpEmail ? (
                        <OTPVerification
                            email={otpEmail}
                            loading={otpLoading}
                            onSubmit={handleOtpVerification}
                        />
                    ) : (
                        <form onSubmit={handleSubmit} className='space-y-4'>
                            <div>
                                <label className='text-sm font-semibold text-gray-700 block mb-1.5'>Email Address</label>
                                <input
                                    type='email'
                                    required
                                    value={form.email}
                                    onChange={e => setForm({ ...form, email: e.target.value })}
                                    placeholder='your@email.com'
                                    className='w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary'
                                />
                            </div>
                            <div>
                                <label className='text-sm font-semibold text-gray-700 block mb-1.5'>Password</label>
                                <div className='relative'>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        required
                                        value={form.password}
                                        onChange={e => setForm({ ...form, password: e.target.value })}
                                        placeholder='••••••••'
                                        className='w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary pr-10'
                                    />
                                    <button type='button' className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400' onClick={() => setShowPassword(!showPassword)}>
                                        {showPassword ? <FaRegEyeSlash size={16} /> : <FaRegEye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div className='text-right'>
                                <Link href={WEBSITE_RESETPASSWORD} onClick={onClose} className='text-xs text-primary hover:underline'>
                                    Forgot password?
                                </Link>
                            </div>
                            <button
                                type='submit'
                                disabled={loading}
                                className='w-full bg-primary text-white font-semibold py-3 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60 text-sm'
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </button>
                            <p className='text-center text-sm text-gray-500'>
                                New customer?{' '}
                                <Link href={WEBSITE_REGISTER} onClick={onClose} className='text-primary font-semibold hover:underline'>
                                    Create an account
                                </Link>
                            </p>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}

export default LoginModal
