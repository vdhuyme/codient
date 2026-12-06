import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, Calendar, User, Briefcase, Users, Flag, Activity, ExternalLink, Github, Star, Clock, CheckCircle2, X, Eye } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { usePublishedProject } from '@/hooks/use.blog.projects'
import LoadingOverlay from '@/components/customs/loading.overlay'
import NotFoundPage from '@/pages/error/not.found.page'
import { dateFormat } from '@/utils/date'
import { defaultAvatar } from '@/utils/avatar'

const PROGRESS_STATUS_LABELS = {
  planning: 'Planning',
  in_progress: 'In Progress',
  on_hold: 'On Hold',
  completed: 'Completed'
}

const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent'
}

const ProjectDetailPage = () => {
  const { id } = useParams()
  const [activeImage, setActiveImage] = useState(null)
  const { data: project, isLoading } = usePublishedProject(id)

  if (isLoading) {
    return <LoadingOverlay />
  }

  if (!project) {
    return <NotFoundPage />
  }

  const progress = Math.min(100, Math.max(0, Number(project.progress) || 0))
  const progressColor = progress >= 100 ? 'bg-green-500' : progress >= 50 ? 'bg-indigo-500' : 'bg-yellow-500'
  const gallery = Array.isArray(project.gallery) ? project.gallery : []
  const techStack = Array.isArray(project.techStack) ? project.techStack : []
  const hasDescriptionHtml = /<\/?[a-z][\s\S]*>/i.test(project.description || '')

  const startDate = project.startDate ? dateFormat(new Date(project.startDate)) : null
  const endDate = project.endDate ? dateFormat(new Date(project.endDate)) : null
  const period = startDate ? `${startDate} - ${endDate || 'Present'}` : 'Not specified'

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

      <div className="relative z-10 container mx-auto max-w-5xl px-4 py-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="mb-8">
          <Link to={'/projects'} className="inline-flex items-center text-sm font-medium text-indigo-400 transition-colors hover:text-indigo-300">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to Projects
          </Link>
        </motion.div>

        <header className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-4 flex flex-wrap items-center gap-2"
          >
            {project.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/20 px-3 py-1 text-xs font-medium text-yellow-300">
                <Star className="h-3 w-3 fill-yellow-300" />
                Featured
              </span>
            )}
            <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-300">
              {PROGRESS_STATUS_LABELS[project.progressStatus] || project.progressStatus}
            </span>
            <span className="rounded-full bg-slate-500/20 px-3 py-1 text-xs font-medium text-slate-300">
              {PRIORITY_LABELS[project.priority] || project.priority} priority
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mb-4 text-3xl font-bold text-white md:text-4xl lg:text-5xl"
          >
            {project.name}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="max-w-3xl text-lg text-gray-300"
          >
            {project.summary || 'No summary provided for this project.'}
          </motion.p>

          {(project.demoUrl || project.repositoryUrl) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-6 flex flex-wrap gap-3"
            >
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-200 transition-colors hover:bg-indigo-500/20 hover:text-white"
                >
                  <ExternalLink className="h-4 w-4" />
                  Live Demo
                </a>
              )}
              {project.repositoryUrl && (
                <a
                  href={project.repositoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-500/20 bg-slate-900/60 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:border-indigo-500/40 hover:text-white"
                >
                  <Github className="h-4 w-4" />
                  Source Code
                </a>
              )}
            </motion.div>
          )}
        </header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="mb-8 overflow-hidden rounded-xl border border-indigo-500/20 bg-slate-900/50 backdrop-blur-sm"
        >
          <img
            src={project.thumbnail || defaultAvatar(project.name)}
            alt={project.name}
            className="max-h-[520px] w-full cursor-zoom-in object-cover"
            onClick={() => setActiveImage(project.thumbnail || defaultAvatar(project.name))}
          />
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-8">
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.45 }}
              className="rounded-xl border border-indigo-500/20 bg-slate-900/50 p-6 backdrop-blur-sm"
            >
              <h2 className="mb-4 text-2xl font-bold text-white">Project Overview</h2>
              {project.description ? (
                hasDescriptionHtml ? (
                  <div className="ql-snow">
                    <div
                      className="prose prose-invert prose-indigo scrollbar-hide ql-editor max-w-full overflow-x-auto font-sans break-words text-gray-400"
                      dangerouslySetInnerHTML={{ __html: project.description }}
                    />
                  </div>
                ) : (
                  <p className="whitespace-pre-line text-gray-300">{project.description}</p>
                )
              ) : (
                <p className="text-gray-400">No description provided for this project.</p>
              )}
            </motion.section>

            {techStack.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="rounded-xl border border-indigo-500/20 bg-slate-900/50 p-6 backdrop-blur-sm"
              >
                <h2 className="mb-4 text-2xl font-bold text-white">Tech Stack</h2>
                <div className="flex flex-wrap gap-2">
                  {techStack.map((tech, index) => (
                    <motion.span
                      key={`${tech}-${index}`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.05 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                      className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/5 px-3 py-1 text-sm font-medium text-indigo-200 backdrop-blur-sm"
                    >
                      {tech}
                    </motion.span>
                  ))}
                </div>
              </motion.section>
            )}

            {gallery.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.55 }}
                className="rounded-xl border border-indigo-500/20 bg-slate-900/50 p-6 backdrop-blur-sm"
              >
                <h2 className="mb-4 text-2xl font-bold text-white">Gallery</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {gallery.map((image, index) => (
                    <motion.button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(image)}
                      className="overflow-hidden rounded-lg border border-indigo-500/20 bg-slate-800 transition-colors hover:border-indigo-500/40"
                      whileHover={{ y: -2 }}
                    >
                      <img src={image} alt={`${project.name} screenshot ${index + 1}`} className="h-48 w-full object-cover" />
                    </motion.button>
                  ))}
                </div>
              </motion.section>
            )}
          </div>

          <aside className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="rounded-xl border border-indigo-500/20 bg-slate-900/50 p-6 backdrop-blur-sm"
            >
              <h2 className="mb-4 text-lg font-semibold text-white">Project Details</h2>
              <div className="space-y-4 text-sm">
                <DetailItem icon={<User className="h-4 w-4" />} label="Client" value={project.client || 'Personal project'} />
                <DetailItem icon={<Briefcase className="h-4 w-4" />} label="Role" value={project.role || 'Not specified'} />
                <DetailItem icon={<Calendar className="h-4 w-4" />} label="Timeline" value={period} />
                <DetailItem
                  icon={<Users className="h-4 w-4" />}
                  label="Team Size"
                  value={project.teamSize ? `${project.teamSize} member(s)` : 'Not specified'}
                />
                <DetailItem
                  icon={<Flag className="h-4 w-4" />}
                  label="Priority"
                  value={PRIORITY_LABELS[project.priority] || project.priority || 'Not specified'}
                />
                <DetailItem icon={<Eye className="h-4 w-4" />} label="Views" value={project.views ?? 0} />
                {project.estimatedHours || project.actualHours ? (
                  <DetailItem
                    icon={<Clock className="h-4 w-4" />}
                    label="Hours"
                    value={`${project.actualHours ?? 0} actual / ${project.estimatedHours ?? 0} estimated`}
                  />
                ) : null}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.55 }}
              className="rounded-xl border border-indigo-500/20 bg-slate-900/50 p-6 backdrop-blur-sm"
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Progress</h2>
                <span className="text-sm font-medium text-indigo-300">{progress}%</span>
              </div>
              <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-700">
                <div className={`h-full rounded-full ${progressColor}`} style={{ width: `${progress}%` }} />
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                {project.progressStatus === 'completed' ? (
                  <CheckCircle2 className="h-4 w-4 text-green-400" />
                ) : (
                  <Activity className="h-4 w-4 text-indigo-400" />
                )}
                <span>{PROGRESS_STATUS_LABELS[project.progressStatus] || project.progressStatus}</span>
              </div>
            </motion.div>
          </aside>
        </div>
      </div>

      {activeImage && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4" onClick={() => setActiveImage(null)}>
          <motion.img
            key={activeImage}
            src={activeImage}
            alt="Project screenshot"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="pointer-events-none max-h-full max-w-full object-contain"
          />
          <button
            type="button"
            className="absolute top-4 right-4 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
            onClick={(event) => {
              event.stopPropagation()
              setActiveImage(null)
            }}
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      )}
    </div>
  )
}

const DetailItem = ({ icon, label, value }) => (
  <div className="flex items-start justify-between gap-3 border-b border-indigo-500/10 pb-3 last:border-0 last:pb-0">
    <div className="flex items-center gap-2 text-gray-400">
      <span className="text-indigo-400">{icon}</span>
      <span>{label}</span>
    </div>
    <span className="text-right font-medium text-gray-200">{value}</span>
  </div>
)

export default ProjectDetailPage
