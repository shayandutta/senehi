'use client'
import React, { useState, useMemo, useEffect } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { MdOutlinePassword } from 'react-icons/md'

const REFRESH_MS = 5000

const secondsLeft = (expiresAt, now) => Math.max(0, Math.round((new Date(expiresAt).getTime() - now) / 1000))

const CountdownBadge = ({ expiresAt, now }) => {
    const secs = secondsLeft(expiresAt, now)
    const mins = Math.floor(secs / 60)
    const rem = secs % 60
    const variant = secs <= 60 ? 'destructive' : secs <= 180 ? 'secondary' : 'default'
    return <Badge variant={variant}>{mins}:{rem.toString().padStart(2, '0')}</Badge>
}

const SuperAdminOtpLookup = () => {
    const [search, setSearch] = useState('')
    const [now, setNow] = useState(() => Date.now())

    const { data, isLoading, isFetching } = useQuery({
        queryKey: ['superadmin-otp-lookup'],
        queryFn: async () => {
            const res = await axios.get('/api/superadmin/otp-lookup')
            return res.data?.data?.otps || []
        },
        refetchInterval: REFRESH_MS,
    })

    useEffect(() => {
        const tick = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(tick)
    }, [])

    const otps = useMemo(() => {
        const list = data || []
        const q = search.trim().toLowerCase()
        const filtered = q ? list.filter(o => o.email.toLowerCase().includes(q)) : list
        return filtered.filter(o => secondsLeft(o.expiresAt, now) > 0)
    }, [data, search, now])

    return (
        <div className="pt-5">
            <div className="mb-6 flex items-center gap-3">
                <MdOutlinePassword size={26} />
                <div>
                    <h1 className="text-2xl font-bold">OTP Lookup</h1>
                    <p className="text-muted-foreground text-sm">
                        Live OTPs currently valid across the platform, for use when SMTP delivery is down. Each entry disappears once its 10-minute window expires.
                    </p>
                </div>
            </div>

            <Card>
                <CardHeader className="pb-3 border-b flex flex-row items-center justify-between gap-4">
                    <Input
                        placeholder="Search by email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="max-w-xs"
                    />
                    <span className="text-xs text-muted-foreground shrink-0">
                        {isFetching ? 'Refreshing...' : `${otps.length} active`}
                    </span>
                </CardHeader>
                <CardContent className="pt-4">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Email</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>OTP</TableHead>
                                <TableHead>Generated At</TableHead>
                                <TableHead>Expires In</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">Loading...</TableCell>
                                </TableRow>
                            ) : otps.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                                        No active OTPs right now. They will appear here as soon as a user requests one.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                otps.map((o) => (
                                    <TableRow key={o._id}>
                                        <TableCell className="font-medium">{o.email}</TableCell>
                                        <TableCell>{o.name || '—'}</TableCell>
                                        <TableCell className="capitalize">{o.role || '—'}</TableCell>
                                        <TableCell>
                                            <span className="font-mono text-base font-semibold tracking-widest">{o.otp}</span>
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {new Date(o.createdAt).toLocaleTimeString()}
                                        </TableCell>
                                        <TableCell>
                                            <CountdownBadge expiresAt={o.expiresAt} now={now} />
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}

export default SuperAdminOtpLookup
