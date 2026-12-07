import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { me } from '@/api/auth'
import { useAuthStore } from '@/stores/auth.store'
import { useAuthorizeStore } from '@/stores/authorize.store'

/** Loads the current user with react-query and mirrors it into the authorize store for permission checks. */
export const useMe = () => {
  const accessToken = useAuthStore((state) => state.accessToken)
  const setUser = useAuthorizeStore((state) => state.setUser)

  const query = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: me,
    enabled: !!accessToken,
    retry: false
  })

  useEffect(() => {
    if (query.data) setUser(query.data)
    if (query.error) setUser(null)
  }, [query.data, query.error, setUser])

  return query
}
