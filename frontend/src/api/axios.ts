import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    headers: { 'Content-Type': 'application/json'},
})

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config
        if (error.response?.status === 401 && !original._retry) {
            original._retry = true
            try {
                const refresh = localStorage.getItem('refresh_token')
                if (!refresh) {
                    localStorage.clear()
                    window.location.href = '/login'
                    return Promise.reject(error)
                }

                const { data } = await axios.post(
                    'http://localhost:8000/api/auth/refresh/',
                    { refresh },
                )

                // simplejwt refresh renvoie généralement uniquement `access`
                if (data.access) localStorage.setItem('access_token', data.access)
                if (data.refresh) localStorage.setItem('refresh_token', data.refresh)
                return api(original)
            } catch  {
                localStorage.clear()
                window.location.href = '/login'
                return Promise.reject(error)
            }
        }
        return Promise.reject(error)
    }
    
)

export default api