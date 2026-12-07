import { useCallback, useMemo, useRef, useState } from 'react'
import { Plus, Edit, Trash2, Star, Calendar, ExternalLink, CheckCircle, TrendingUp, FolderKanban } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import ServerDataTable from '@/components/ui/server-data-table'
import FileUpload from '@/components/ui/file-upload'
import ImageGallery from '@/components/ui/image-gallery'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import BlockNoteEditor from '@/components/ui/block-note-editor'
import PermissionGuard from '@/guards/permission-guard'
import { useProjects, useProjectMutations, DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from '@/hooks/use.projects'
import { convertSortingToParams } from '@/utils/convert-sorting-params'
import { defaultAvatar } from '@/utils/avatar'
import { PROJECT_SCHEMA } from '../schema/project.schema'

const STATUS_OPTIONS = [
  { value: 'drafted', label: 'Drafted' },
  { value: 'published', label: 'Published' },
  { value: 'archived', label: 'Archived' }
]

const PROGRESS_STATUS_OPTIONS = [
  { value: 'planning', label: 'Planning' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' }
]

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' }
]

const FEATURED_OPTIONS = [
  { value: 'true', label: 'Featured only' },
  { value: 'false', label: 'Not featured' }
]

const STATUS_VARIANTS = {
  published: 'default',
  drafted: 'secondary',
  archived: 'outline'
}

const PROGRESS_STATUS_VARIANTS = {
  planning: 'outline',
  in_progress: 'secondary',
  on_hold: 'outline',
  completed: 'default'
}

const PRIORITY_VARIANTS = {
  low: 'outline',
  medium: 'secondary',
  high: 'default',
  urgent: 'destructive'
}

const DEFAULT_FORM_VALUES = {
  name: '',
  summary: '',
  description: '',
  thumbnail: null,
  gallery: [],
  techStack: '',
  repositoryUrl: '',
  demoUrl: '',
  status: 'published',
  progressStatus: 'planning',
  priority: 'medium',
  progress: 0,
  featured: false,
  client: '',
  role: '',
  teamSize: '',
  estimatedHours: '',
  actualHours: '',
  startDate: '',
  endDate: '',
  sortOrder: 0
}

const ALL_FILTER = 'all'

const normalizeString = (value) => {
  const trimmed = typeof value === 'string' ? value.trim() : value
  return trimmed ? trimmed : null
}

const normalizeNumber = (value) => (value === '' || value === null || value === undefined ? null : Number(value))

const RequiredMark = () => <span className="text-destructive">*</span>

const OptionSelect = ({ id, options, value, onChange, placeholder, invalid }) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger id={id} aria-invalid={invalid} className="w-full">
      <SelectValue placeholder={placeholder} />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectGroup>
    </SelectContent>
  </Select>
)

const ProjectForm = ({ defaultValues, onSubmit, isEdit = false, loading = false }) => {
  const submitInFlight = useRef(false)
  const {
    control,
    handleSubmit,
    formState: { isValid },
    watch
  } = useForm({
    resolver: zodResolver(PROJECT_SCHEMA),
    defaultValues: {
      ...DEFAULT_FORM_VALUES,
      ...defaultValues
    },
    mode: 'onChange'
  })

  const watchedSummary = watch('summary')
  const watchedProgress = Number(watch('progress')) || 0

  const handleFormSubmit = async (data) => {
    if (submitInFlight.current || loading) return

    submitInFlight.current = true

    try {
      const techStack = (data.techStack || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)

      await onSubmit({
        name: data.name.trim(),
        summary: normalizeString(data.summary),
        description: normalizeString(data.description),
        thumbnail: data.thumbnail || null,
        gallery: Array.isArray(data.gallery) ? data.gallery : [],
        techStack,
        repositoryUrl: normalizeString(data.repositoryUrl),
        demoUrl: normalizeString(data.demoUrl),
        status: data.status,
        progressStatus: data.progressStatus,
        priority: data.priority,
        progress: Number(data.progress) || 0,
        featured: Boolean(data.featured),
        client: normalizeString(data.client),
        role: normalizeString(data.role),
        teamSize: normalizeNumber(data.teamSize),
        estimatedHours: normalizeNumber(data.estimatedHours),
        actualHours: normalizeNumber(data.actualHours),
        startDate: data.startDate || null,
        endDate: data.endDate || null,
        sortOrder: Number(data.sortOrder) || 0
      })
    } finally {
      submitInFlight.current = false
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="flex min-h-0 flex-col gap-4">
      <DialogBody>
        <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                <FieldLabel htmlFor="project-name">
                  Project Name <RequiredMark />
                </FieldLabel>
                <Input {...field} id="project-name" aria-invalid={fieldState.invalid} placeholder="Enter project name" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="summary"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                <FieldLabel htmlFor="project-summary">Summary</FieldLabel>
                <Textarea
                  {...field}
                  id="project-summary"
                  aria-invalid={fieldState.invalid}
                  placeholder="A short description of the project"
                  rows={3}
                />
                {!fieldState.error && <FieldDescription>{`${watchedSummary?.length || 0}/1000 characters`}</FieldDescription>}
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="description"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                <FieldLabel>Description</FieldLabel>
                <BlockNoteEditor value={field.value} onChange={field.onChange} placeholder="Describe the project, your role, and the outcomes..." />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="thumbnail"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                <FieldLabel>Thumbnail</FieldLabel>
                <FileUpload value={field.value} onChange={field.onChange} placeholder="Upload project thumbnail" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="gallery"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                <FieldLabel>Gallery</FieldLabel>
                <FileUpload
                  multiple
                  maxFiles={8}
                  value={field.value}
                  onChange={(value) => field.onChange(value || [])}
                  placeholder="Upload project screenshots"
                />
                {!fieldState.error && <FieldDescription>Upload up to 8 screenshots of the project</FieldDescription>}
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="techStack"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                <FieldLabel htmlFor="project-tech-stack">Tech Stack</FieldLabel>
                <Input {...field} id="project-tech-stack" aria-invalid={fieldState.invalid} placeholder="React, Node.js, PostgreSQL" />
                {!fieldState.error && <FieldDescription>Separate technologies with commas, e.g. React, Node.js, PostgreSQL</FieldDescription>}
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="repositoryUrl"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-repository-url">Repository URL</FieldLabel>
                <Input {...field} id="project-repository-url" aria-invalid={fieldState.invalid} placeholder="https://github.com/username/project" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="demoUrl"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-demo-url">Demo URL</FieldLabel>
                <Input {...field} id="project-demo-url" aria-invalid={fieldState.invalid} placeholder="https://project-demo.com" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="status"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-status">
                  Status <RequiredMark />
                </FieldLabel>
                <OptionSelect
                  id="project-status"
                  options={STATUS_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select status"
                  invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="progressStatus"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-progress-status">
                  Progress Status <RequiredMark />
                </FieldLabel>
                <OptionSelect
                  id="project-progress-status"
                  options={PROGRESS_STATUS_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select progress status"
                  invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="priority"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-priority">
                  Priority <RequiredMark />
                </FieldLabel>
                <OptionSelect
                  id="project-priority"
                  options={PRIORITY_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select priority"
                  invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="progress"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-progress">
                  Progress (%) <RequiredMark />
                </FieldLabel>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={watchedProgress}
                    onChange={(e) => field.onChange(e.target.value)}
                    className="bg-muted accent-primary h-2 flex-1 cursor-pointer appearance-none rounded-full"
                  />
                  <Input {...field} id="project-progress" aria-invalid={fieldState.invalid} type="number" min="0" max="100" className="w-24" />
                </div>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="client"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-client">Client</FieldLabel>
                <Input {...field} id="project-client" aria-invalid={fieldState.invalid} placeholder="Client or company name" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="role"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-role">Your Role</FieldLabel>
                <Input {...field} id="project-role" aria-invalid={fieldState.invalid} placeholder="e.g. Full-stack Developer" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="teamSize"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-team-size">Team Size</FieldLabel>
                <Input {...field} id="project-team-size" aria-invalid={fieldState.invalid} type="number" min="1" placeholder="e.g. 4" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="sortOrder"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-sort-order">Sort Order</FieldLabel>
                <Input {...field} id="project-sort-order" aria-invalid={fieldState.invalid} type="number" min="0" placeholder="0" />
                {!fieldState.error && <FieldDescription>Lower numbers appear first</FieldDescription>}
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="estimatedHours"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-estimated-hours">Estimated Hours</FieldLabel>
                <Input {...field} id="project-estimated-hours" aria-invalid={fieldState.invalid} type="number" min="0" placeholder="e.g. 120" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="actualHours"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-actual-hours">Actual Hours</FieldLabel>
                <Input {...field} id="project-actual-hours" aria-invalid={fieldState.invalid} type="number" min="0" placeholder="e.g. 140" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="startDate"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-start-date">Start Date</FieldLabel>
                <Input {...field} id="project-start-date" aria-invalid={fieldState.invalid} type="date" value={field.value || ''} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="endDate"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="project-end-date">End Date</FieldLabel>
                <Input {...field} id="project-end-date" aria-invalid={fieldState.invalid} type="date" value={field.value || ''} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="featured"
            control={control}
            render={({ field }) => (
              <Field className="md:col-span-2">
                <FieldLabel htmlFor="project-featured">Featured</FieldLabel>
                <div className="flex items-center gap-2">
                  <Switch id="project-featured" checked={Boolean(field.value)} onCheckedChange={field.onChange} />
                  <span className="text-muted-foreground text-sm">Show this project in featured sections</span>
                </div>
              </Field>
            )}
          />
        </FieldGroup>
      </DialogBody>

      <DialogFooter>
        <Button type="submit" disabled={!isValid || loading}>
          {loading && <Spinner data-icon="inline-start" />}
          {isEdit ? 'Update Project' : 'Create Project'}
        </Button>
      </DialogFooter>
    </form>
  )
}

const ProgressBar = ({ value = 0 }) => {
  const percent = Math.min(100, Math.max(0, Number(value) || 0))

  return (
    <div className="w-32">
      <div className="text-muted-foreground mb-1 flex items-center justify-between text-xs">
        <span>{percent}%</span>
      </div>
      <div className="bg-muted h-1.5 w-full overflow-hidden rounded-full">
        <div className="bg-primary h-full rounded-full" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

const ProjectsPage = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [sorting, setSorting] = useState([])
  const [progressStatusFilter, setProgressStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [featuredFilter, setFeaturedFilter] = useState('')

  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)

  const projectsParams = useMemo(
    () => ({
      search: searchQuery,
      page: currentPage,
      limit: pageSize,
      ...convertSortingToParams(sorting),
      ...(featuredFilter ? { featured: featuredFilter === 'true' } : {}),
      ...(progressStatusFilter ? { progressStatus: progressStatusFilter } : {}),
      ...(priorityFilter ? { priority: priorityFilter } : {})
    }),
    [currentPage, searchQuery, pageSize, sorting, featuredFilter, progressStatusFilter, priorityFilter]
  )

  const { data: projectsData, isLoading: projectsLoading, error: projectsError, isFetching: projectsFetching } = useProjects(projectsParams)
  const mutations = useProjectMutations()

  const handleCreate = useCallback(() => {
    setSelectedProject(null)
    setCreateDialogOpen(true)
  }, [])

  const handleEdit = useCallback((project) => {
    setSelectedProject(project)
    setEditDialogOpen(true)
  }, [])

  const handleDelete = useCallback((project) => {
    setSelectedProject(project)
    setDeleteDialogOpen(true)
  }, [])

  const handleFormSubmit = useCallback(
    async (data, isEdit = false) => {
      try {
        if (isEdit && selectedProject) {
          await mutations.updateProject.mutateAsync({ id: selectedProject.id, data })
          setEditDialogOpen(false)
        } else {
          await mutations.createProject.mutateAsync(data)
          setCreateDialogOpen(false)
        }
      } catch (error) {
        console.error('Failed to save project:', error)
      }
    },
    [selectedProject, mutations]
  )

  const handleDeleteConfirm = useCallback(async () => {
    try {
      await mutations.deleteProject.mutateAsync(selectedProject.id)
      setDeleteDialogOpen(false)
      setSelectedProject(null)
    } catch (error) {
      console.error('Failed to delete project:', error)
    }
  }, [selectedProject, mutations])

  const handlePageSizeChange = useCallback((newPageSize) => {
    setPageSize(newPageSize)
    setCurrentPage(1)
  }, [])

  const handleSortChange = useCallback((newSorting) => {
    setSorting(newSorting)
    setCurrentPage(1)
  }, [])

  const resetFilters = useCallback(() => {
    setProgressStatusFilter('')
    setPriorityFilter('')
    setFeaturedFilter('')
    setCurrentPage(1)
  }, [])

  const editDefaultValues = useMemo(() => {
    if (!selectedProject) return undefined

    return {
      name: selectedProject.name || '',
      summary: selectedProject.summary || '',
      description: selectedProject.description || '',
      thumbnail: selectedProject.thumbnail || null,
      gallery: selectedProject.gallery || [],
      techStack: (selectedProject.techStack || []).join(', '),
      repositoryUrl: selectedProject.repositoryUrl || '',
      demoUrl: selectedProject.demoUrl || '',
      status: selectedProject.status || 'published',
      progressStatus: selectedProject.progressStatus || 'planning',
      priority: selectedProject.priority || 'medium',
      progress: selectedProject.progress ?? 0,
      featured: Boolean(selectedProject.featured),
      client: selectedProject.client || '',
      role: selectedProject.role || '',
      teamSize: selectedProject.teamSize ?? '',
      estimatedHours: selectedProject.estimatedHours ?? '',
      actualHours: selectedProject.actualHours ?? '',
      startDate: selectedProject.startDate ? String(selectedProject.startDate).slice(0, 10) : '',
      endDate: selectedProject.endDate ? String(selectedProject.endDate).slice(0, 10) : '',
      sortOrder: selectedProject.sortOrder ?? 0
    }
  }, [selectedProject])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'thumbnail',
        header: 'Thumbnail',
        cell: ({ row }) => (
          <div className="bg-muted h-12 w-16 overflow-hidden rounded-lg">
            <ImageGallery>
              <img src={row.original.thumbnail || defaultAvatar(row.original.name)} alt={row.original.name} className="size-full object-cover" />
            </ImageGallery>
          </div>
        ),
        enableSorting: false
      },
      {
        accessorKey: 'name',
        header: 'Project',
        cell: ({ row }) => (
          <div className="max-w-xs">
            <div className="flex items-center gap-2">
              <h4 className="text-foreground truncate font-medium">{row.original.name}</h4>
              {row.original.featured && <Star className="fill-primary text-primary size-3.5" />}
            </div>
            <p className="text-muted-foreground line-clamp-2 text-sm">{row.original.summary || 'No summary'}</p>
          </div>
        ),
        enableSorting: true
      },
      {
        accessorKey: 'techStack',
        header: 'Tech Stack',
        cell: ({ row }) => (
          <div className="flex max-w-52 flex-wrap gap-1">
            {(row.original.techStack || []).slice(0, 3).map((tech, index) => (
              <Badge key={`${tech}-${index}`} variant="secondary">
                {tech}
              </Badge>
            ))}
            {(row.original.techStack || []).length > 3 && <Badge variant="secondary">+{(row.original.techStack || []).length - 3}</Badge>}
            {(!row.original.techStack || row.original.techStack.length === 0) && <span className="text-muted-foreground text-xs">-</span>}
          </div>
        ),
        enableSorting: false
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <Badge variant={STATUS_VARIANTS[row.original.status] || 'secondary'}>{row.original.status}</Badge>,
        enableSorting: true
      },
      {
        accessorKey: 'progressStatus',
        header: 'Progress Status',
        cell: ({ row }) => (
          <Badge variant={PROGRESS_STATUS_VARIANTS[row.original.progressStatus] || 'secondary'}>
            {(row.original.progressStatus || '').replace('_', ' ')}
          </Badge>
        ),
        enableSorting: true
      },
      {
        accessorKey: 'priority',
        header: 'Priority',
        cell: ({ row }) => <Badge variant={PRIORITY_VARIANTS[row.original.priority] || 'secondary'}>{row.original.priority}</Badge>,
        enableSorting: true
      },
      {
        accessorKey: 'progress',
        header: 'Progress',
        cell: ({ row }) => <ProgressBar value={row.original.progress} />,
        enableSorting: true
      },
      {
        accessorKey: 'updatedAt',
        header: 'Updated',
        cell: ({ row }) => (
          <div className="text-muted-foreground flex items-center gap-1">
            <Calendar className="size-4" />
            {new Date(row.original.updatedAt).toLocaleDateString()}
          </div>
        ),
        enableSorting: true
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            {row.original.status === 'published' && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => window.open(`/projects/${row.original.id}/${row.original.slug}`, '_blank', 'noopener,noreferrer')}
                  >
                    <ExternalLink />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>View public page</TooltipContent>
              </Tooltip>
            )}

            <PermissionGuard required={'project.update'}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(row.original)}>
                    <Edit />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit project</TooltipContent>
              </Tooltip>
            </PermissionGuard>

            <PermissionGuard required={'project.delete'}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(row.original)}>
                    <Trash2 />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete project</TooltipContent>
              </Tooltip>
            </PermissionGuard>
          </div>
        )
      }
    ],
    [handleEdit, handleDelete]
  )

  if (projectsError) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <h3 className="text-destructive text-lg font-medium">Error loading projects</h3>
          <p className="text-muted-foreground">{projectsError.message}</p>
        </div>
      </div>
    )
  }

  const projects = projectsData?.items?.flatMap((item) => item || []) || []
  const totalCount = projectsData?.meta?.totalItems || 0
  const isLoading = projectsLoading || projectsFetching
  const publishedCount = projects.filter((project) => project.status === 'published').length
  const featuredCount = projects.filter((project) => project.featured).length
  const completedCount = projects.filter((project) => project.progressStatus === 'completed').length

  const statCards = [
    { label: 'Total Projects', value: totalCount, icon: FolderKanban },
    { label: 'Published', value: publishedCount, icon: CheckCircle },
    { label: 'Featured', value: featuredCount, icon: Star },
    { label: 'Completed', value: completedCount, icon: TrendingUp }
  ]

  const filters = [
    { value: progressStatusFilter, setValue: setProgressStatusFilter, allLabel: 'All progress', options: PROGRESS_STATUS_OPTIONS },
    { value: priorityFilter, setValue: setPriorityFilter, allLabel: 'All priorities', options: PRIORITY_OPTIONS },
    { value: featuredFilter, setValue: setFeaturedFilter, allLabel: 'All projects', options: FEATURED_OPTIONS }
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-foreground text-3xl font-bold">Projects Management</h1>
          <p className="text-muted-foreground mt-2">Create, edit, and manage your portfolio projects</p>
        </div>

        <div className="flex items-center gap-3">
          <PermissionGuard required={'project.create'}>
            <Button onClick={handleCreate} disabled={mutations.createProject.isPending}>
              <Plus data-icon="inline-start" />
              Create Project
            </Button>
          </PermissionGuard>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center justify-between">
                <div className="py-4">
                  <p className="text-muted-foreground text-sm font-medium">{stat.label}</p>
                  <p className="text-foreground mt-1 text-2xl font-bold">{stat.value}</p>
                </div>
                <div className="bg-primary/10 flex size-12 items-center justify-center rounded-lg">
                  <Icon className="text-primary size-6" />
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Projects</CardTitle>
          <CardDescription>Manage and organize your portfolio projects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            {filters.map((filter) => (
              <Select
                key={filter.allLabel}
                value={filter.value || ALL_FILTER}
                onValueChange={(value) => {
                  filter.setValue(value === ALL_FILTER ? '' : value)
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={ALL_FILTER}>{filter.allLabel}</SelectItem>
                    {filter.options.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            ))}

            {(progressStatusFilter || priorityFilter || featuredFilter) && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            )}
          </div>

          <ServerDataTable
            data={projects}
            columns={columns}
            totalCount={totalCount}
            pageSize={pageSize}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onSearch={setSearchQuery}
            onPageSizeChange={handlePageSizeChange}
            loading={isLoading}
            searchPlaceholder="Search projects..."
            onSort={handleSortChange}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </CardContent>
      </Card>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>Fill in the details to add a new portfolio project</DialogDescription>
          </DialogHeader>
          <ProjectForm onSubmit={(data) => handleFormSubmit(data, false)} loading={mutations.createProject.isPending} />
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription>Update the project details</DialogDescription>
          </DialogHeader>
          <ProjectForm
            defaultValues={editDefaultValues}
            onSubmit={(data) => handleFormSubmit(data, true)}
            isEdit={true}
            loading={mutations.updateProject.isPending}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Project"
        description={`Are you sure you want to delete "${selectedProject?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
        loading={mutations.deleteProject.isPending}
      />
    </div>
  )
}

export default ProjectsPage
