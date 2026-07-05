import axios from 'axios'

const api = axios.create()

let refreshing = null

api.interceptors.response.use(
    res => res,
    async (error) => {
        const original = error.config
        if (error.response?.status === 401 && !original._retry) {
            original._retry = true
            if (!refreshing) {
                refreshing = axios.post('/api/auth/refresh').finally(() => { refreshing = null })
            }
            try {
                await refreshing
                return api(original)
            } catch {
                window.location.href = '/auth/login'
                return Promise.reject(error)
            }
        }
        return Promise.reject(error)
    }
)

export default api
