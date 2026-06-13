import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    items: []
}

export const wishlistReducer = createSlice({
    name: 'wishlistStore',
    initialState,
    reducers: {
        toggleWishlist: (state, action) => {
            const id = action.payload
            const exists = state.items.indexOf(id)
            if (exists >= 0) {
                state.items.splice(exists, 1)
            } else {
                state.items.push(id)
            }
        },
        removeFromWishlist: (state, action) => {
            state.items = state.items.filter(id => id !== action.payload)
        }
    }
})

export const { toggleWishlist, removeFromWishlist } = wishlistReducer.actions
export default wishlistReducer.reducer
