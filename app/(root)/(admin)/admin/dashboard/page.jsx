import React from 'react'
import VendorOverview from './VendorOverview'

const AdminDashboard = () => {
    return (
        <div>
            <div className="pt-4">
                <h1 className="text-2xl font-bold">Store analytics</h1>
                <p className="text-sm text-muted-foreground mt-0.5">Earnings, orders and catalogue performance for your store.</p>
            </div>
            <VendorOverview />
        </div>
    )
}

export default AdminDashboard
