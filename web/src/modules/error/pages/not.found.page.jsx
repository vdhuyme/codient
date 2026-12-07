import { Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

const NotFoundPage = () => {
  return (
    <div className="bg-background flex min-h-svh flex-col items-center justify-center gap-6 px-4 py-12 text-center">
      <h1 className="text-foreground text-9xl font-bold">404</h1>
      <h2 className="text-primary text-2xl font-medium">Page Not Found</h2>
      <p className="text-muted-foreground max-w-md">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>
      <Button variant="outline" size="lg" asChild>
        <Link to="/">
          <Home data-icon="inline-start" />
          Back to Home
        </Link>
      </Button>
    </div>
  )
}

export default NotFoundPage
