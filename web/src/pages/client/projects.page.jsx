import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, ChevronLeft, Star, LoaderCircle, Calendar, User, ArrowRight, Filter, Sparkles, ExternalLink, Github } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDebounce } from '@/hooks/use.debounce'
import { dateFormat } from '@/utils/date'
import { useBlogProjects } from '@/hooks/use.blog.projects'
import { SORT_ORDERS } from '@/utils/constants'
import LoadingOverlay from '@/components/customs/loading.overlay'
import { defaultAvatar } from '@/utils/avatar'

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

const PROGRESS_STATUS_COLORS = {
  planning: 'bg-slate-500/20 text-slate-300',
  in_progress: 'bg-indigo-500/20 text-indigo-300',
  on_hold: 'bg-yellow-500/20 text-yellow-300',
  completed: 'bg-green-500/20 text-green-300'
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
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-slate-950 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(79,70,229,0.3),rgba(15,23,42,0.9))]" />
      </div>

      <div className="absolute inset-0 z-0">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-white"
            initial={{
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
              y: Math.random() * (typeof window !== 'undefined' ? window.innerHeight : 800),
              scale: Math.random() * 0.3 + 0.2,
              opacity: Math.random() * 0.3 + 0.1
            }}
            animate={{
              y: [null, Math.random() * -100 - 50],
              opacity: [null, 0]
            }}
            transition={{
              duration: Math.random() * 15 + 15,
              repeat: Number.POSITIVE_INFINITY,
              ease: 'linear'
            }}
            style={{
              boxShadow: `0 0 ${Math.random() * 5 + 2}px ${Math.random() * 1 + 0.5}px rgba(79, 70, 229, 0.3)`
            }}
          />
        ))}
      </div>

      <div className="relative z-10 container mx-auto max-w-6xl px-4 py-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="mb-8">
          <Link to={'/'} className="inline-flex items-center text-sm font-medium text-indigo-400 transition-colors hover:text-indigo-300">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Home
          </Link>
        </motion.div>

        <header className="mb-12 text-center">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-4 text-4xl font-bold text-white md:text-5xl"
          >
            <motion.span
              initial={{ backgroundPosition: '0% 0%' }}
              animate={{ backgroundPosition: '100% 0%' }}
              transition={{ duration: 8, repeat: Number.POSITIVE_INFINITY, repeatType: 'reverse' }}
              style={{
                backgroundImage: 'linear-gradient(90deg, #fff, #a5b4fc, #fff)',
                backgroundSize: '200%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              Things I&apos;ve Built
            </motion.span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mx-auto mb-8 max-w-2xl text-gray-300"
          >
            A collection of products, experiments, and client work I have designed and built end to end.
          </motion.p>

          <div className="mx-auto mb-8 flex max-w-3xl flex-col items-center justify-between gap-4 sm:flex-row">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative w-full max-w-md"
            >
              <input
                type="search"
                placeholder="Search projects..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full rounded-md border border-indigo-500/30 bg-slate-900/80 px-4 py-2 pl-10 text-white placeholder-gray-400 backdrop-blur-sm focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 focus:outline-none"
              />
              <Search className="absolute top-3 left-3 h-4 w-4 text-gray-400" />

              {isFetching && !isInitialLoad && (
                <div className="absolute top-3 right-3 h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent"></div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={() => setFeaturedOnly((value) => !value)}
                className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                  featuredOnly
                    ? 'border-yellow-500/40 bg-yellow-500/10 text-yellow-300'
                    : 'border-indigo-500/30 bg-slate-900/80 text-gray-300 hover:text-indigo-300'
                }`}
              >
                <Star className={`h-4 w-4 ${featuredOnly ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                Featured
              </button>

              <div className="flex items-center">
                <Filter className="mr-2 h-4 w-4 text-indigo-400" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="appearance-none rounded-md border border-indigo-500/30 bg-slate-900/80 px-6 py-2 text-white backdrop-blur-sm focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 focus:outline-none"
                >
                  <option value={SORT_ORDERS.DESC}>Latest</option>
                  <option value={SORT_ORDERS.ASC}>Oldest</option>
                </select>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-wrap justify-center gap-2"
          >
            {PROGRESS_STATUSES.map((status, index) => (
              <motion.button
                key={status.value || 'all'}
                type="button"
                onClick={() => setProgressStatus(status.value)}
                className={`cursor-pointer rounded-full px-4 py-1 text-sm font-medium transition-all ${
                  progressStatus === status.value
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : 'bg-slate-800/50 text-gray-400 hover:bg-slate-800 hover:text-gray-300'
                }`}
                whileHover={{ y: -2 }}
                whileTap={{ y: 0 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.5 + index * 0.05 }}
              >
                {status.label}
              </motion.button>
            ))}
          </motion.div>

          {debouncedSearch && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-gray-400">
              {projects.length > 0
                ? `Found ${projects.length} project${projects.length !== 1 ? 's' : ''} for "${debouncedSearch}"`
                : `No projects found for "${debouncedSearch}"`}
            </motion.p>
          )}
        </header>

        {isFetching && !isInitialLoad && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="py-8 text-center">
            <LoaderCircle className="mx-auto mb-4 h-10 w-10 animate-spin text-indigo-400 opacity-50" />
          </motion.div>
        )}

        {projects.length > 0 && (
          <>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, index) => (
                <ProjectCard key={`${project.id}-${index}`} project={project} index={index} />
              ))}
            </div>

            <div ref={observerRef} className="mt-10 flex justify-center">
              {isFetchingNextPage && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-indigo-400">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent"></div>
                  <span className="text-sm">Loading more projects...</span>
                </motion.div>
              )}
              {!hasNextPage && projects.length > 0 && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-gray-400">
                  You&apos;ve reached the end of the project list
                </motion.p>
              )}
            </div>

            <div className="mt-8 text-center text-sm text-gray-400">
              Showing {projects.length} of {totalProjects} projects
            </div>
          </>
        )}

        {!isLoading && projects.length === 0 && !isError && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg border border-indigo-500/20 bg-slate-900/50 p-12 text-center"
          >
            <Sparkles className="mx-auto mb-4 h-12 w-12 text-indigo-400/60" />
            <h3 className="mb-2 text-xl font-semibold text-white">No projects found</h3>
            <p className="text-gray-400">Try adjusting your search or filters.</p>
          </motion.div>
        )}

        {isError && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="py-12 text-center">
            <div className="mb-4 text-red-400">
              <h3 className="mb-2 text-xl font-semibold">Failed to load projects</h3>
              <p>Please try again later or check your connection.</p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

const ProjectCard = ({ project, index }) => {
  const progress = Math.min(100, Math.max(0, Number(project.progress) || 0))
  const progressColor = progress >= 100 ? 'bg-green-500' : progress >= 50 ? 'bg-indigo-500' : 'bg-yellow-500'

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 + index * 0.08 }}
      className="group flex flex-col overflow-hidden rounded-lg border border-indigo-500/20 bg-slate-900/50 backdrop-blur-sm transition-all hover:border-indigo-500/40"
    >
      <Link to={`/projects/${project.id}/${project.slug}`} className="flex h-full flex-col">
        <div className="relative h-52 overflow-hidden">
          <motion.div className="absolute inset-0 z-10 bg-indigo-900/20" whileHover={{ opacity: 0 }} transition={{ duration: 0.3 }} />
          <motion.img
            src={project.thumbnail || defaultAvatar(project.name)}
            alt={project.name}
            className="h-full w-full object-cover"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.5 }}
          />

          {project.featured && (
            <span className="absolute top-3 left-3 z-20 inline-flex items-center gap-1 rounded-full bg-yellow-500/90 px-2.5 py-1 text-xs font-semibold text-slate-950">
              <Star className="h-3 w-3 fill-slate-950" />
              Featured
            </span>
          )}

          <div className="absolute right-0 bottom-0 left-0 z-20 flex items-center justify-between bg-gradient-to-t from-slate-900 to-transparent p-4">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${PROGRESS_STATUS_COLORS[project.progressStatus] || 'bg-slate-500/20 text-slate-300'}`}
            >
              {PROGRESS_STATUS_LABELS[project.progressStatus] || project.progressStatus}
            </span>
            <span className="text-xs font-medium text-gray-300">{progress}% complete</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h2 className="mb-2 text-xl font-bold text-white transition-colors group-hover:text-indigo-300">{project.name}</h2>
          <p className="mb-4 line-clamp-3 text-sm text-gray-300">{project.summary || 'No summary provided.'}</p>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {(project.techStack || []).slice(0, 4).map((tech, techIndex) => (
              <span
                key={`${tech}-${techIndex}`}
                className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300"
              >
                {tech}
              </span>
            ))}
            {(project.techStack || []).length > 4 && (
              <span className="rounded-full border border-slate-500/30 bg-slate-500/10 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                +{(project.techStack || []).length - 4}
              </span>
            )}
          </div>

          <div className="mb-4">
            <div className="mb-1 flex items-center justify-between text-xs text-gray-400">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
              <div className={`h-full rounded-full ${progressColor}`} style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400">
            <div className="flex items-center">
              <User className="mr-1 h-3 w-3" />
              <span>{project.client || project.author?.name || 'Personal project'}</span>
            </div>
            <div className="flex items-center">
              <Calendar className="mr-1 h-3 w-3" />
              <span>{project.createdAt ? dateFormat(new Date(project.createdAt)) : 'Unknown date'}</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-indigo-500/10 pt-4">
            <span className="flex items-center text-sm font-medium text-indigo-400 transition-colors group-hover:text-indigo-300">
              View Project <ArrowRight className="ml-1 h-4 w-4" />
            </span>
            <div className="flex items-center gap-2 text-gray-500">
              {project.repositoryUrl && <Github className="h-4 w-4" />}
              {project.demoUrl && <ExternalLink className="h-4 w-4" />}
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  )
}

export default ProjectsPage
