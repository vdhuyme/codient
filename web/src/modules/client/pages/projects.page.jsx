import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, ChevronLeft, Star, Calendar, User, ArrowRight, Filter, Sparkles, ExternalLink, Github } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDebounce } from '@/hooks/use.debounce'
import { dateFormat } from '@/utils/date'
import { useBlogProjects } from '@/hooks/use.blog.projects'
import { SORT_ORDERS } from '@/utils/constants'
import LoadingOverlay from '@/components/customs/loading.overlay'
import { defaultAvatar } from '@/utils/avatar'
import { cn } from '@/lib/utils'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'

const PROGRESS_STATUSES = [
  { value: '', label: 'All projects' },
  { value: 'planning', label: 'Planning' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' }
]

const PROGRESS_STATUS_LABELS = {
  planning: 'Planning',
  in_progress: 'In Progress',
  on_hold: 'On Hold',
  completed: 'Completed'
}

const PROGRESS_STATUS_VARIANTS = {
  planning: 'secondary',
  in_progress: 'default',
  on_hold: 'outline',
  completed: 'default'
}

const ProjectsPage = () => {
  const [searchInput, setSearchInput] = useState('')
  const [progressStatus, setProgressStatus] = useState('')
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [sort, setSort] = useState(SORT_ORDERS.DESC)
  const [isInitialLoad, setIsInitialLoad] = useState(true)
  const observerRef = useRef()

  const debouncedSearch = useDebounce(searchInput, 500)

  const {
    data: projectsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    isFetching
  } = useBlogProjects({
    searchQuery: debouncedSearch,
    sortOrder: sort,
    progressStatus: progressStatus || undefined,
    featured: featuredOnly
  })

  const projects = useMemo(() => projectsData?.pages?.flatMap((page) => page.items || []) || [], [projectsData])
  const totalProjects = projectsData?.pages?.[0]?.meta?.totalItems || 0

  useEffect(() => {
    if (projects.length >= 0 && !isLoading) {
      setIsInitialLoad(false)
    }
  }, [projects, isLoading])

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      {
        threshold: 0.1,
        rootMargin: '500px'
      }
    )

    const current = observerRef.current
    if (current) {
      observer.observe(current)
    }

    return () => {
      if (current) {
        observer.unobserve(current)
      }
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  if (isInitialLoad && isLoading && projects.length === 0) {
    return <LoadingOverlay />
  }

  return (
    <div className="bg-background min-h-svh">
      <div className="container mx-auto flex max-w-6xl flex-col gap-12 px-4 py-12">
        <div>
          <Button variant="link" asChild className="px-0">
            <Link to="/">
              <ChevronLeft data-icon="inline-start" />
              Back to Home
            </Link>
          </Button>
        </div>

        <header className="flex flex-col items-center gap-8 text-center">
          <div className="flex flex-col gap-4">
            <h1 className="text-foreground text-4xl font-bold md:text-5xl">Things I&apos;ve Built</h1>
            <p className="text-muted-foreground mx-auto max-w-2xl">
              A collection of products, experiments, and client work I have designed and built end to end.
            </p>
          </div>

          <div className="flex w-full max-w-3xl flex-col items-center justify-between gap-4 sm:flex-row">
            <InputGroup className="max-w-md">
              <InputGroupInput type="search" placeholder="Search projects..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              {isFetching && !isInitialLoad && (
                <InputGroupAddon align="inline-end">
                  <Spinner />
                </InputGroupAddon>
              )}
            </InputGroup>

            <div className="flex items-center gap-2">
              <Button type="button" variant={featuredOnly ? 'secondary' : 'outline'} onClick={() => setFeaturedOnly((value) => !value)}>
                <Star data-icon="inline-start" className={cn(featuredOnly && 'fill-current')} />
                Featured
              </Button>

              <Filter className="text-primary size-4" />
              <Select value={sort} onValueChange={setSort}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={SORT_ORDERS.DESC}>Latest</SelectItem>
                    <SelectItem value={SORT_ORDERS.ASC}>Oldest</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {PROGRESS_STATUSES.map((status) => (
              <Button
                key={status.value || 'all'}
                type="button"
                size="sm"
                variant={progressStatus === status.value ? 'secondary' : 'ghost'}
                className="rounded-full"
                onClick={() => setProgressStatus(status.value)}
              >
                {status.label}
              </Button>
            ))}
          </div>

          {debouncedSearch && (
            <p className="text-muted-foreground text-sm">
              {projects.length > 0
                ? `Found ${projects.length} project${projects.length !== 1 ? 's' : ''} for "${debouncedSearch}"`
                : `No projects found for "${debouncedSearch}"`}
            </p>
          )}
        </header>

        {isFetching && !isInitialLoad && (
          <div className="text-muted-foreground flex justify-center py-8">
            <Spinner className="size-10" />
          </div>
        )}

        {projects.length > 0 && (
          <div className="flex flex-col gap-8">
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <ProjectCard key={`${project.id}-${index}`} project={project} />
              ))}
            </div>

            <div ref={observerRef} className="flex justify-center">
              {isFetchingNextPage && (
                <div className="text-primary flex items-center gap-2">
                  <Spinner />
                  <span className="text-sm">Loading more projects...</span>
                </div>
              )}
              {!hasNextPage && projects.length > 0 && (
                <p className="text-muted-foreground text-sm">You&apos;ve reached the end of the project list</p>
              )}
            </div>

            <div className="text-muted-foreground text-center text-sm">
              Showing {projects.length} of {totalProjects} projects
            </div>
          </div>
        )}

        {!isLoading && projects.length === 0 && !isError && (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-12 text-center">
            <Sparkles className="text-muted-foreground size-12" />
            <h3 className="text-foreground text-xl font-semibold">No projects found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters.</p>
          </div>
        )}

        {isError && (
          <Alert variant="destructive">
            <AlertTitle>Failed to load projects</AlertTitle>
            <AlertDescription>Please try again later or check your connection.</AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  )
}

const ProjectCard = ({ project }) => {
  const progress = Math.min(100, Math.max(0, Number(project.progress) || 0))
  const techStack = project.techStack || []

  return (
    <Link to={`/projects/${project.id}/${project.slug}`} className="group">
      <Card className="group-hover:border-primary/40 h-full overflow-hidden pt-0 transition-colors">
        <div className="relative h-52 overflow-hidden">
          <img src={project.thumbnail || defaultAvatar(project.name)} alt={project.name} className="size-full object-cover" />

          {project.featured && (
            <Badge className="absolute top-3 left-3">
              <Star className="fill-current" />
              Featured
            </Badge>
          )}

          <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
            <Badge variant={PROGRESS_STATUS_VARIANTS[project.progressStatus] || 'secondary'}>
              {PROGRESS_STATUS_LABELS[project.progressStatus] || project.progressStatus}
            </Badge>
            <Badge variant="secondary">{progress}% complete</Badge>
          </div>
        </div>

        <CardHeader>
          <CardTitle className="group-hover:text-primary text-xl font-bold transition-colors">{project.name}</CardTitle>
          <CardDescription className="line-clamp-3">{project.summary || 'No summary provided.'}</CardDescription>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col gap-4">
          <div className="flex flex-wrap gap-1.5">
            {techStack.slice(0, 4).map((tech, techIndex) => (
              <Badge key={`${tech}-${techIndex}`} variant="outline">
                {tech}
              </Badge>
            ))}
            {techStack.length > 4 && <Badge variant="secondary">+{techStack.length - 4}</Badge>}
          </div>

          <div className="flex flex-col gap-1">
            <div className="text-muted-foreground flex items-center justify-between text-xs">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
              <div className="bg-primary h-full rounded-full" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="text-muted-foreground mt-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1">
              <User className="size-3" />
              <span>{project.client || project.author?.name || 'Personal project'}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="size-3" />
              <span>{project.createdAt ? dateFormat(new Date(project.createdAt)) : 'Unknown date'}</span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="justify-between border-t">
          <span className="text-primary flex items-center gap-1 text-sm font-medium">
            View Project <ArrowRight className="size-4" />
          </span>
          <div className="text-muted-foreground flex items-center gap-2">
            {project.repositoryUrl && <Github className="size-4" />}
            {project.demoUrl && <ExternalLink className="size-4" />}
          </div>
        </CardFooter>
      </Card>
    </Link>
  )
}

export default ProjectsPage
