import { combineReducers, configureStore } from "@reduxjs/toolkit"
import persistReducer from "redux-persist/es/persistReducer"
import persistStore from "redux-persist/es/persistStore"
import localStorage from "redux-persist/es/storage"
import createTransform from "redux-persist/es/createTransform"
import authReducer from "./reducer/authReducer"
import cartReducer  from "./reducer/cartReducer"
import wishlistReducer from "./reducer/wishlistReducer"

const rootReducer = combineReducers({
    authStore: authReducer,
    cartStore: cartReducer,
    wishlistStore: wishlistReducer
})

const sanitizeCart = createTransform(
    (state) => state,
    (state) => {
        const products = (state?.products || []).filter(Boolean)
        return { ...state, products, count: products.length }
    },
    { whitelist: ['cartStore'] }
)

const persistConfig = {
    key: 'root',
    storage: localStorage,
    transforms: [sanitizeCart],
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({ serializableCheck: false })
})

export const persistor = persistStore(store)