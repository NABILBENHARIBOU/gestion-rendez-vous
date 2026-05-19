import api from './axios'
import type { AuthResponse, LoginCredentials } from '../types'

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await api.post('/auth/login/', credentials)
    return data
  },

  register: async (payload: Record<string, string>): Promise<AuthResponse> => {
    const { data } = await api.post('/auth/register/', payload)
    return data
  },

  getMonProfil: async () => {
    const { data } = await api.get('/mon-profil/')
    return data
  },

  updateMonProfil: async (payload: Partial<Record<string, string>>) => {
    const { data } = await api.patch('/mon-profil/', payload)
    return data
  },

  changePassword: async (payload: {
    ancien_password: string
    nouveau_password: string
    nouveau_password2: string
  }) => {
    const { data } = await api.put('/mon-profil/password/', payload)
    return data
  },

  
  logout: async (): Promise<void> => {
    try {
        const refresh = localStorage.getItem('refresh_token')
        if (refresh) {
            await api.post('/auth/logout/', { refresh })
        }
    } catch (error) {
        console.error('Erreur lors de la déconnexion', error)
    } finally {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/login'
    }
},
}