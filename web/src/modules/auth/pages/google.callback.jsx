import { callback } from '@/api/auth'
import LoadingOverlay from '@/components/customs/loading.overlay'
import { useAuthStore } from '@/stores/auth.store'
import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'

const GoogleCallback = () => {
  const queryParams = new URLSearchParams(window.location.search)
  const code = queryParams.get('code')

  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const setAuthToken = useAuthStore((s) => s.setAuthToken)
  const handledCode = useRef(null)

  const handleCallback = useCallback(
    async (code) => {
      setIsLoading(true)
      try {
        const { accessToken, refreshToken } = await callback(code)
        setAuthToken({ accessToken, refreshToken })
        navigate('/')
      } catch (error) {
        toast.error(error?.data?.message || 'An error occurred during login')
        console.error('Fail to login:', error)
        navigate('/')
      } finally {
        setIsLoading(false)
      }
    },
    [navigate, setAuthToken]
  )

  useEffect(() => {
    if (code && handledCode.current !== code) {
      handledCode.current = code
      handleCallback(code)
    }
  }, [code, handleCallback])

  if (isLoading) {
    return <LoadingOverlay />
  }

  return null
}

export default GoogleCallback
