import { Spinner } from '@/components/ui/spinner'

const LoadingOverlay = () => (
  <div className="bg-background/80 fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm">
    <Spinner className="size-8" />
  </div>
)

export default LoadingOverlay
