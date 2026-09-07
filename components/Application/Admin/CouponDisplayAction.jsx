'use client'
import { ListItemIcon, MenuItem } from '@mui/material'
import CampaignIcon from '@mui/icons-material/Campaign'
import { useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { showToast } from '@/lib/showToast'

// row action: mark this coupon as THE one shown on every product page (or turn it off)
const CouponDisplayAction = ({ row }) => {
    const queryClient = useQueryClient()
    const isDisplayed = !!row.original.isDisplayed

    const toggle = async () => {
        try {
            const { data } = await axios.put('/api/coupon/set-display', {
                _id: row.original._id,
                value: !isDisplayed,
            })
            if (!data.success) throw new Error(data.message)
            showToast('success', data.message)
            queryClient.invalidateQueries({ queryKey: ['coupon-data'] })
        } catch (err) {
            showToast('error', err.message)
        }
    }

    return (
        <MenuItem key="display" onClick={toggle}>
            <ListItemIcon>
                <CampaignIcon />
            </ListItemIcon>
            {isDisplayed ? 'Stop displaying' : 'Display on product page'}
        </MenuItem>
    )
}

export default CouponDisplayAction
