import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      setAuthToken: ({ accessToken, refreshToken }) =>
        set((state) => ({ accessToken: accessToken ?? state.accessToken, refreshToken: refreshToken ?? state.refreshToken })),
      setAccessToken: (accessToken) => set({ accessToken }),
      logout: () => set({ accessToken: null, refreshToken: null })
    }),
    { name: 'auth' }
  )
)

export const isAuthenticated = () => !!useAuthStore.getState().accessToken
