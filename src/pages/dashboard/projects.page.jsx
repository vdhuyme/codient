import { useCallback, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Star, Calendar, ExternalLink, CheckCircle, TrendingUp, FolderKanban } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog'
import Input from '@/components/ui/input'
import Label from '@/components/ui/label'
import Select from '@/components/ui/select'
import Textarea from '@/components/ui/textarea'
import Badge from '@/components/ui/badge'
import Switch from '@/components/ui/switch'
import Tooltip from '@/components/ui/tooltip'
import DataTable from '@/components/ui/data-table'
import FileUpload from '@/components/ui/file-upload'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import QuillEditor from '@/components/ui/quill-editor'
import PermissionGuard from '@/hocs/permission-guard'
import { useProjects, useProjectMutations, DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from '@/hooks/use.projects'
import { convertSortingToParams } from '@/utils/convert-sorting-params'
import { defaultAvatar } from '@/utils/avatar'
import { PROJECT_SCHEMA } from './schema/project.schema'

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

const STATUS_VARIANTS = {
  published: 'success',
  drafted: 'warning',
  archived: 'secondary'
}

const PROGRESS_STATUS_VARIANTS = {
  planning: 'secondary',
  in_progress: 'default',
  on_hold: 'warning',
  completed: 'success'
}

const PRIORITY_VARIANTS = {
  low: 'secondary',
  medium: 'default',
  high: 'warning',
  urgent: 'error'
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

const FormField = ({ label, required, error, hint, children }) => (
  <div className="space-y-2">
    <Label required={required}>{label}</Label>
    {children}
    {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
    {error && <p className="text-sm text-red-400">{error.message}</p>}
  </div>
)

const normalizeString = (value) => {
  const trimmed = typeof value === 'string' ? value.trim() : value
  return trimmed ? trimmed : null
}

const normalizeNumber = (value) => (value === '' || value === null || value === undefined ? null : Number(value))

const ProjectForm = ({ defaultValues, onSubmit, isEdit = false, loading = false }) => {
  const submitInFlight = useRef(false)
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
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
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <FormField label="Project Name" required error={errors.name}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <Input {...field} placeholder="Enter project name" className={errors.name ? 'border-red-500' : ''} />
              )}
            />
          </FormField>
        </div>

        <div className="md:col-span-2">
          <FormField label="Summary" error={errors.summary} hint={`${watchedSummary?.length || 0}/1000 characters`}>
            <Controller
              name="summary"
              control={control}
              render={({ field }) => (
                <Textarea {...field} placeholder="A short description of the project" rows={3} className={errors.summary ? 'border-red-500' : ''} />
              )}
            />
          </FormField>
        </div>

        <div className="md:col-span-2">
          <FormField label="Description" error={errors.description}>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <QuillEditor value={field.value} onChange={field.onChange} placeholder="Describe the project, your role, and the outcomes..." />
              )}
            />
          </FormField>
        </div>

        <div className="md:col-span-2">
          <FormField label="Thumbnail" error={errors.thumbnail}>
            <Controller
              name="thumbnail"
              control={control}
              render={({ field }) => <FileUpload value={field.value} onChange={field.onChange} placeholder="Upload project thumbnail" />}
            />
          </FormField>
        </div>

        <div className="md:col-span-2">
          <FormField label="Gallery" error={errors.gallery} hint="Upload up to 8 screenshots of the project">
            <Controller
              name="gallery"
              control={control}
              render={({ field }) => (
                <FileUpload
                  multiple
                  maxFiles={8}
                  value={field.value}
                  onChange={(value) => field.onChange(value || [])}
                  placeholder="Upload project screenshots"
                />
              )}
            />
          </FormField>
        </div>

        <div className="md:col-span-2">
          <FormField label="Tech Stack" error={errors.techStack} hint="Separate technologies with commas, e.g. React, Node.js, PostgreSQL">
            <Controller
              name="techStack"
              control={control}
              render={({ field }) => <Input {...field} placeholder="React, Node.js, PostgreSQL" />}
            />
          </FormField>
        </div>

        <FormField label="Repository URL" error={errors.repositoryUrl}>
          <Controller
            name="repositoryUrl"
            control={control}
            render={({ field }) => (
              <Input {...field} placeholder="https://github.com/username/project" className={errors.repositoryUrl ? 'border-red-500' : ''} />
            )}
          />
        </FormField>

        <FormField label="Demo URL" error={errors.demoUrl}>
          <Controller
            name="demoUrl"
            control={control}
            render={({ field }) => (
              <Input {...field} placeholder="https://project-demo.com" className={errors.demoUrl ? 'border-red-500' : ''} />
            )}
          />
        </FormField>

        <FormField label="Status" required error={errors.status}>
          <Controller
            name="status"
            control={control}
            render={({ field }) => <Select options={STATUS_OPTIONS} value={field.value} onChange={field.onChange} placeholder="Select status" />}
          />
        </FormField>

        <FormField label="Progress Status" required error={errors.progressStatus}>
          <Controller
            name="progressStatus"
            control={control}
            render={({ field }) => (
              <Select options={PROGRESS_STATUS_OPTIONS} value={field.value} onChange={field.onChange} placeholder="Select progress status" />
            )}
          />
        </FormField>

        <FormField label="Priority" required error={errors.priority}>
          <Controller
            name="priority"
            control={control}
            render={({ field }) => <Select options={PRIORITY_OPTIONS} value={field.value} onChange={field.onChange} placeholder="Select priority" />}
          />
        </FormField>

        <FormField label="Progress (%)" required error={errors.progress}>
          <Controller
            name="progress"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={watchedProgress}
                  onChange={(e) => field.onChange(e.target.value)}
                  className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-slate-700 accent-indigo-500"
                />
                <Input {...field} type="number" min="0" max="100" className="w-24" />
              </div>
            )}
          />
        </FormField>

        <FormField label="Client" error={errors.client}>
          <Controller
            name="client"
            control={control}
            render={({ field }) => <Input {...field} placeholder="Client or company name" />}
          />
        </FormField>

        <FormField label="Your Role" error={errors.role}>
          <Controller name="role" control={control} render={({ field }) => <Input {...field} placeholder="e.g. Full-stack Developer" />} />
        </FormField>

        <FormField label="Team Size" error={errors.teamSize}>
          <Controller
            name="teamSize"
            control={control}
            render={({ field }) => <Input {...field} type="number" min="1" placeholder="e.g. 4" className={errors.teamSize ? 'border-red-500' : ''} />}
          />
        </FormField>

        <FormField label="Sort Order" error={errors.sortOrder} hint="Lower numbers appear first">
          <Controller
            name="sortOrder"
            control={control}
            render={({ field }) => <Input {...field} type="number" min="0" placeholder="0" className={errors.sortOrder ? 'border-red-500' : ''} />}
          />
        </FormField>

        <FormField label="Estimated Hours" error={errors.estimatedHours}>
          <Controller
            name="estimatedHours"
            control={control}
            render={({ field }) => <Input {...field} type="number" min="0" placeholder="e.g. 120" />}
          />
        </FormField>

        <FormField label="Actual Hours" error={errors.actualHours}>
          <Controller
            name="actualHours"
            control={control}
            render={({ field }) => <Input {...field} type="number" min="0" placeholder="e.g. 140" />}
          />
        </FormField>

        <FormField label="Start Date" error={errors.startDate}>
          <Controller
            name="startDate"
            control={control}
            render={({ field }) => <Input {...field} type="date" value={field.value || ''} />}
          />
        </FormField>

        <FormField label="End Date" error={errors.endDate}>
          <Controller
            name="endDate"
            control={control}
            render={({ field }) => <Input {...field} type="date" value={field.value || ''} className={errors.endDate ? 'border-red-500' : ''} />}
          />
        </FormField>

        <div className="md:col-span-2">
          <FormField label="Featured">
            <Controller
              name="featured"
              control={control}
              render={({ field }) => (
                <Switch checked={Boolean(field.value)} onChange={(e) => field.onChange(e.target.checked)} label="Show this project in featured sections" />
              )}
            />
          </FormField>
        </div>
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="submit" loading={loading} disabled={!isValid || loading}>
          {isEdit ? 'Update Project' : 'Create Project'}
        </Button>
      </div>
    </form>
  )
}

const ProgressBar = ({ value = 0 }) => {
  const percent = Math.min(100, Math.max(0, Number(value) || 0))
  const color = percent >= 100 ? 'bg-green-500' : percent >= 50 ? 'bg-indigo-500' : 'bg-yellow-500'

  return (
    <div className="w-32">
      <div className="mb-1 flex items-center justify-between text-xs text-gray-400">
        <span>{percent}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${percent}%` }} />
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
          <div className="h-12 w-16 overflow-hidden rounded-lg bg-slate-700">
            <img
              src={row.original.thumbnail || defaultAvatar(row.original.name)}
              alt={row.original.name}
              className="h-full w-full object-cover"
            />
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
              <h4 className="truncate font-medium text-white">{row.original.name}</h4>
              {row.original.featured && <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />}
            </div>
            <p className="line-clamp-2 text-sm text-gray-400">{row.original.summary || 'No summary'}</p>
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
              <Badge key={`${tech}-${index}`} variant="secondary" size="sm">
                {tech}
              </Badge>
            ))}
            {(row.original.techStack || []).length > 3 && (
              <Badge variant="secondary" size="sm">
                +{(row.original.techStack || []).length - 3}
              </Badge>
            )}
            {(!row.original.techStack || row.original.techStack.length === 0) && <span className="text-xs text-gray-500">-</span>}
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
          <div className="flex items-center text-gray-400">
            <Calendar className="mr-1 h-4 w-4" />
            {new Date(row.original.updatedAt).toLocaleDateString()}
          </div>
        ),
        enableSorting: true
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center space-x-2">
            {row.original.status === 'published' && (
              <Tooltip content="View public page">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(`/projects/${row.original.id}/${row.original.slug}`, '_blank', 'noopener,noreferrer')}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Tooltip>
            )}

            <PermissionGuard required={'project.update'}>
              <Tooltip content="Edit project">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(row.original)}>
                  <Edit className="h-4 w-4" />
                </Button>
              </Tooltip>
            </PermissionGuard>

            <PermissionGuard required={'project.delete'}>
              <Tooltip content="Delete project">
                <Button variant="ghost" size="sm" onClick={() => handleDelete(row.original)}>
                  <Trash2 className="h-4 w-4 text-red-400" />
                </Button>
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
          <h3 className="text-lg font-medium text-red-400">Error loading projects</h3>
          <p className="text-gray-400">{projectsError.message}</p>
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
    { label: 'Total Projects', value: totalCount, icon: FolderKanban, bgClass: 'bg-indigo-500/20', iconClass: 'text-indigo-500' },
    { label: 'Published', value: publishedCount, icon: CheckCircle, bgClass: 'bg-green-500/20', iconClass: 'text-green-500' },
    { label: 'Featured', value: featuredCount, icon: Star, bgClass: 'bg-yellow-500/20', iconClass: 'text-yellow-500' },
    { label: 'Completed', value: completedCount, icon: TrendingUp, bgClass: 'bg-purple-500/20', iconClass: 'text-purple-500' }
  ]

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold text-white">Projects Management</h1>
          <p className="mt-2 text-gray-400">Create, edit, and manage your portfolio projects</p>
        </div>

        <div className="flex items-center gap-3">
          <PermissionGuard required={'project.create'}>
            <Button onClick={handleCreate} disabled={mutations.createProject.isPending}>
              <Plus className="mr-2 h-4 w-4" />
              Create Project
            </Button>
          </PermissionGuard>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
              <Card hover>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="py-4">
                      <p className="text-sm font-medium text-gray-400">{stat.label}</p>
                      <p className="mt-1 text-2xl font-bold text-white">{stat.value}</p>
                    </div>
                    <div className={`h-12 w-12 rounded-lg ${stat.bgClass} flex items-center justify-center`}>
                      <Icon className={`h-6 w-6 ${stat.iconClass}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )
        })}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card>
          <CardHeader>
            <CardTitle>All Projects</CardTitle>
            <CardDescription>Manage and organize your portfolio projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <select
                value={progressStatusFilter}
                onChange={(e) => {
                  setProgressStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="rounded-lg border border-indigo-500/20 bg-slate-800/50 px-3 py-2 text-sm text-white backdrop-blur-sm focus:border-indigo-500/40 focus:outline-none"
              >
                <option value="">All progress</option>
                {PROGRESS_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="rounded-lg border border-indigo-500/20 bg-slate-800/50 px-3 py-2 text-sm text-white backdrop-blur-sm focus:border-indigo-500/40 focus:outline-none"
              >
                <option value="">All priorities</option>
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <select
                value={featuredFilter}
                onChange={(e) => {
                  setFeaturedFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="rounded-lg border border-indigo-500/20 bg-slate-800/50 px-3 py-2 text-sm text-white backdrop-blur-sm focus:border-indigo-500/40 focus:outline-none"
              >
                <option value="">All projects</option>
                <option value="true">Featured only</option>
                <option value="false">Not featured</option>
              </select>

              {(progressStatusFilter || priorityFilter || featuredFilter) && (
                <Button variant="ghost" size="sm" onClick={resetFilters}>
                  Clear filters
                </Button>
              )}
            </div>

            <DataTable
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
              serverSort={true}
              sorting={sorting}
              onSortingChange={setSorting}
            />
          </CardContent>
        </Card>
      </motion.div>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} size="xxl">
        <DialogContent className="scrollbar-hide max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogClose onClose={() => setCreateDialogOpen(false)} />
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
            <DialogDescription>Fill in the details to add a new portfolio project</DialogDescription>
          </DialogHeader>
          <ProjectForm onSubmit={(data) => handleFormSubmit(data, false)} loading={mutations.createProject.isPending} />
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen} size="xxl">
        <DialogContent className="scrollbar-hide max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogClose onClose={() => setEditDialogOpen(false)} />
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
