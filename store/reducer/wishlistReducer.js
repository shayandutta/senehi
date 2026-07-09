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
        },
        // replace list with a reconciled set of ids (e.g. after dropping
        // deleted / no-longer-existing products)
        syncWishlist: (state, action) => {
            const valid = new Set(action.payload)
            state.items = state.items.filter(id => valid.has(id))
        },
        clearWishlist: (state) => {
            state.items = []
        }
    }
})

export const { toggleWishlist, removeFromWishlist, syncWishlist, clearWishlist } = wishlistReducer.actions
export default wishlistReducer.reducer
