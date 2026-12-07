import { useState } from 'react'
import { ChevronLeft, Calendar, User, Briefcase, Users, Flag, Activity, ExternalLink, Github, Star, Clock, CheckCircle2, Eye } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { usePublishedProject } from '@/hooks/use.blog.projects'
import LoadingOverlay from '@/components/customs/loading.overlay'
import NotFoundPage from '@/modules/error/pages/not.found.page'
import { dateFormat } from '@/utils/date'
import { defaultAvatar } from '@/utils/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'

const RICH_TEXT_CLASS =
  'max-w-full overflow-x-auto break-words leading-7 text-foreground [&>*+*]:mt-4 [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:text-xl [&_h3]:font-semibold [&_img]:rounded-lg [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-4 [&_ul]:list-disc [&_ul]:pl-6'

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
  const gallery = Array.isArray(project.gallery) ? project.gallery : []
  const techStack = Array.isArray(project.techStack) ? project.techStack : []
  const hasDescriptionHtml = /<\/?[a-z][\s\S]*>/i.test(project.description || '')

  const startDate = project.startDate ? dateFormat(new Date(project.startDate)) : null
  const endDate = project.endDate ? dateFormat(new Date(project.endDate)) : null
  const period = startDate ? `${startDate} - ${endDate || 'Present'}` : 'Not specified'

  return (
    <div className="bg-background min-h-svh">
      <div className="container mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12">
        <div>
          <Button variant="link" asChild className="px-0">
            <Link to="/projects">
              <ChevronLeft data-icon="inline-start" />
              Back to Projects
            </Link>
          </Button>
        </div>

        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {project.featured && (
              <Badge>
                <Star className="fill-current" />
                Featured
              </Badge>
            )}
            <Badge variant="secondary">{PROGRESS_STATUS_LABELS[project.progressStatus] || project.progressStatus}</Badge>
            <Badge variant="outline">{PRIORITY_LABELS[project.priority] || project.priority} priority</Badge>
          </div>

          <h1 className="text-foreground text-3xl font-bold md:text-4xl lg:text-5xl">{project.name}</h1>

          <p className="text-muted-foreground max-w-3xl text-lg">{project.summary || 'No summary provided for this project.'}</p>

          {(project.demoUrl || project.repositoryUrl) && (
            <div className="mt-2 flex flex-wrap gap-3">
              {project.demoUrl && (
                <Button asChild>
                  <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink data-icon="inline-start" />
                    Live Demo
                  </a>
                </Button>
              )}
              {project.repositoryUrl && (
                <Button variant="outline" asChild>
                  <a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">
                    <Github data-icon="inline-start" />
                    Source Code
                  </a>
                </Button>
              )}
            </div>
          )}
        </header>

        <Card className="overflow-hidden p-0">
          <img
            src={project.thumbnail || defaultAvatar(project.name)}
            alt={project.name}
            className="max-h-[520px] w-full cursor-zoom-in object-cover"
            onClick={() => setActiveImage(project.thumbnail || defaultAvatar(project.name))}
          />
        </Card>

        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="flex flex-col gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl font-bold">Project Overview</CardTitle>
              </CardHeader>
              <CardContent>
                {project.description ? (
                  hasDescriptionHtml ? (
                    <div className={RICH_TEXT_CLASS} dangerouslySetInnerHTML={{ __html: project.description }} />
                  ) : (
                    <p className="text-foreground whitespace-pre-line">{project.description}</p>
                  )
                ) : (
                  <p className="text-muted-foreground">No description provided for this project.</p>
                )}
              </CardContent>
            </Card>

            {techStack.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Tech Stack</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {techStack.map((tech, index) => (
                    <Badge key={`${tech}-${index}`} variant="outline" className="text-sm">
                      {tech}
                    </Badge>
                  ))}
                </CardContent>
              </Card>
            )}

            {gallery.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl font-bold">Gallery</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {gallery.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setActiveImage(image)}
                      className="bg-muted hover:border-primary/40 overflow-hidden rounded-lg border transition-colors"
                    >
                      <img src={image} alt={`${project.name} screenshot ${index + 1}`} className="h-48 w-full object-cover" />
                    </button>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <aside className="flex flex-col gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Project Details</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 text-sm">
                <DetailItem icon={<User className="size-4" />} label="Client" value={project.client || 'Personal project'} />
                <DetailItem icon={<Briefcase className="size-4" />} label="Role" value={project.role || 'Not specified'} />
                <DetailItem icon={<Calendar className="size-4" />} label="Timeline" value={period} />
                <DetailItem
                  icon={<Users className="size-4" />}
                  label="Team Size"
                  value={project.teamSize ? `${project.teamSize} member(s)` : 'Not specified'}
                />
                <DetailItem
                  icon={<Flag className="size-4" />}
                  label="Priority"
                  value={PRIORITY_LABELS[project.priority] || project.priority || 'Not specified'}
                />
                <DetailItem icon={<Eye className="size-4" />} label="Views" value={project.views ?? 0} />
                {project.estimatedHours || project.actualHours ? (
                  <DetailItem
                    icon={<Clock className="size-4" />}
                    label="Hours"
                    value={`${project.actualHours ?? 0} actual / ${project.estimatedHours ?? 0} estimated`}
                  />
                ) : null}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Progress</CardTitle>
                <CardAction className="text-primary text-sm font-medium">{progress}%</CardAction>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="bg-muted h-2 w-full overflow-hidden rounded-full">
                  <div className="bg-primary h-full rounded-full" style={{ width: `${progress}%` }} />
                </div>
                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                  {project.progressStatus === 'completed' ? (
                    <CheckCircle2 className="text-primary size-4" />
                  ) : (
                    <Activity className="text-primary size-4" />
                  )}
                  <span>{PROGRESS_STATUS_LABELS[project.progressStatus] || project.progressStatus}</span>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

      <Dialog open={!!activeImage} onOpenChange={(open) => !open && setActiveImage(null)}>
        <DialogContent className="p-2 sm:max-w-5xl" aria-describedby={undefined}>
          <DialogTitle className="sr-only">Project screenshot</DialogTitle>
          {activeImage && <img src={activeImage} alt="Project screenshot" className="max-h-[85vh] w-full rounded-md object-contain" />}
        </DialogContent>
      </Dialog>
    </div>
  )
}

const DetailItem = ({ icon, label, value }) => (
  <div className="flex items-start justify-between gap-3 border-b pb-3 last:border-0 last:pb-0">
    <div className="text-muted-foreground flex items-center gap-2">
      <span className="text-primary">{icon}</span>
      <span>{label}</span>
    </div>
    <span className="text-foreground text-right font-medium">{value}</span>
  </div>
)

export default ProjectDetailPage
