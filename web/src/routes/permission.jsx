import { useMe } from '@/hooks/use.auth'
import { useAuthorizeStore } from '@/stores/authorize.store'

/** Renders children only when the logged-in user has `permission`; renders nothing while `/me` is loading. */
const PermissionRoute = ({ permission, children }) => {
  const { isPending } = useMe()
  const user = useAuthorizeStore((state) => state.user)

  if (isPending) return null

  if (!user?.permissions?.includes(permission)) {
    return (
      <div className="flex flex-col items-center gap-2 py-16 text-center">
        <h1 className="text-2xl font-semibold">403</h1>
        <p className="text-muted-foreground">You do not have permission to view this page.</p>
      </div>
    )
  }

  return children
}

export default PermissionRoute
