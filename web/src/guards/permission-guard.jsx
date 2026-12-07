import { useAuthorizeStore } from '@/stores/authorize.store'

/** Renders children only when the current user holds the required permission(s). */
export default function PermissionGuard({ required, mode = 'every', children }) {
  const hasPermission = useAuthorizeStore((state) => state.hasPermission)
  return hasPermission(required, mode) ? <>{children}</> : null
}
