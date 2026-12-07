import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthorizeStore = create(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      hasPermission: (permission, mode = 'every') => {
        const permissions = useAuthorizeStore.getState().user?.permissions ?? []
        const list = Array.isArray(permission) ? permission : [permission]
        return mode === 'every' ? list.every((p) => permissions.includes(p)) : list.some((p) => permissions.includes(p))
      }
    }),
    { name: 'authorize', partialize: (state) => ({ user: state.user }) }
  )
)
