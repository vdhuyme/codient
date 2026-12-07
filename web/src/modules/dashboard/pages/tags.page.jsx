import { useState, useMemo, useCallback } from 'react'
import { Plus, Edit, Trash2, Tag as TagIcon } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel, FieldError } from '@/components/ui/field'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import ServerDataTable from '@/components/ui/server-data-table'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import { useTags, useTagMutations } from '@/hooks/use.tags'
import { convertSortingToParams } from '@/utils/convert-sorting-params'
import { TAG_SCHEMA } from '../schema/tag.schema'
import PermissionGuard from '@/guards/permission-guard'

const DEFAULT_PAGE_SIZE = 10
const PAGE_SIZE_OPTIONS = [10, 20, 30, 50]

const TagForm = ({ defaultValues, onSubmit, isEdit = false, loading = false }) => {
  const {
    control,
    handleSubmit,
    formState: { isValid }
  } = useForm({
    resolver: zodResolver(TAG_SCHEMA),
    defaultValues: {
      name: '',
      status: 'published',
      ...defaultValues
    },
    mode: 'onChange'
  })

  const handleFormSubmit = async (data) => {
    onSubmit(data)
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="flex min-h-0 flex-col gap-4">
      <DialogBody>
        <FieldGroup>
          <Controller
            name="name"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="tag-name">
                  Name <span className="text-destructive">*</span>
                </FieldLabel>
                <Input {...field} id="tag-name" placeholder="Enter tag name" aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="status"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="tag-status">
                  Status <span className="text-destructive">*</span>
                </FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="tag-status" className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="blocked">Blocked</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </FieldGroup>
      </DialogBody>

      <DialogFooter>
        <Button type="submit" disabled={!isValid || loading}>
          {loading && <Spinner data-icon="inline-start" />}
          {isEdit ? 'Update Tag' : 'Create Tag'}
        </Button>
      </DialogFooter>
    </form>
  )
}

const TagsPage = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [sorting, setSorting] = useState([])

  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedTag, setSelectedTag] = useState(null)

  const tagsParams = useMemo(
    () => ({
      search: searchQuery,
      page: currentPage,
      limit: pageSize,
      ...convertSortingToParams(sorting)
    }),
    [currentPage, searchQuery, pageSize, sorting]
  )

  const { data: tagsData, isLoading: tagsLoading, error: tagsError, isFetching: tagsFetching } = useTags(tagsParams)
  const mutations = useTagMutations()

  const handleCreate = useCallback(() => {
    setSelectedTag(null)
    setCreateDialogOpen(true)
  }, [])

  const handleEdit = useCallback((tag) => {
    setSelectedTag(tag)
    setEditDialogOpen(true)
  }, [])

  const handleDelete = useCallback((tag) => {
    setSelectedTag(tag)
    setDeleteDialogOpen(true)
  }, [])

  const handleFormSubmit = useCallback(
    async (data, isEdit = false) => {
      try {
        if (isEdit && selectedTag) {
          await mutations.updateTag.mutateAsync({ id: selectedTag.id, data })
          setEditDialogOpen(false)
        } else {
          await mutations.createTag.mutateAsync(data)
          setCreateDialogOpen(false)
        }
      } catch (error) {
        console.error('Failed to save tag:', error)
      }
    },
    [selectedTag, mutations]
  )

  const handleDeleteConfirm = useCallback(async () => {
    try {
      await mutations.deleteTag.mutateAsync(selectedTag.id)
      setDeleteDialogOpen(false)
    } catch (error) {
      console.error('Failed to delete tag:', error)
    }
  }, [selectedTag, mutations])

  const handlePageSizeChange = useCallback((newPageSize) => {
    setPageSize(newPageSize)
    setCurrentPage(1)
  }, [])

  const handleSortChange = useCallback((newSorting) => {
    setSorting(newSorting)
    setCurrentPage(1)
  }, [])

  const editDefaultValues = useMemo(() => {
    return selectedTag
      ? {
          name: selectedTag.name,
          status: selectedTag.status
        }
      : undefined
  }, [selectedTag])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <TagIcon className="text-muted-foreground size-4" />
            <span className="font-medium">{row.original.name}</span>
          </div>
        ),
        enableSorting: true
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <Badge variant={row.original.status === 'published' ? 'default' : 'secondary'}>{row.original.status}</Badge>,
        enableSorting: true
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        cell: ({ row }) => <div className="text-muted-foreground">{new Date(row.original.createdAt).toLocaleDateString()}</div>,
        enableSorting: true
      },
      {
        accessorKey: 'updatedAt',
        header: 'Updated',
        cell: ({ row }) => <div className="text-muted-foreground">{new Date(row.original.updatedAt).toLocaleDateString()}</div>,
        enableSorting: true
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <PermissionGuard required={'tag.update'}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Edit tag" onClick={() => handleEdit(row.original)}>
                    <Edit />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit tag</TooltipContent>
              </Tooltip>
            </PermissionGuard>

            <PermissionGuard required={'tag.delete'}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Delete tag" className="text-destructive" onClick={() => handleDelete(row.original)}>
                    <Trash2 />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete tag</TooltipContent>
              </Tooltip>
            </PermissionGuard>
          </div>
        )
      }
    ],
    [handleEdit, handleDelete]
  )

  if (tagsError) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <h3 className="text-destructive text-lg font-medium">Error loading tags</h3>
          <p className="text-muted-foreground">{tagsError.message}</p>
        </div>
      </div>
    )
  }

  const tags = tagsData?.items?.flatMap((item) => item || []) || []
  const totalCount = tagsData?.meta?.totalItems || 0
  const isLoading = tagsLoading || tagsFetching

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold">Tags Management</h1>
          <p className="text-muted-foreground mt-2">Create, edit, and manage your blog tags</p>
        </div>

        <Button onClick={handleCreate} disabled={mutations.createTag.isPending}>
          <Plus data-icon="inline-start" />
          Create Tag
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[
          { label: 'Total Tags', value: totalCount },
          { label: 'Published', value: tags.filter((t) => t.status === 'published').length }
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold">{stat.value}</p>
              </div>
              <div className="bg-primary/10 flex size-12 items-center justify-center rounded-lg">
                <TagIcon className="text-primary size-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Tags</CardTitle>
          <CardDescription>Manage and organize your blog tags</CardDescription>
        </CardHeader>
        <CardContent>
          <ServerDataTable
            data={tags}
            columns={columns}
            totalCount={totalCount}
            pageSize={pageSize}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onSearch={setSearchQuery}
            onPageSizeChange={handlePageSizeChange}
            loading={isLoading}
            searchPlaceholder="Search tags..."
            onSort={handleSortChange}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </CardContent>
      </Card>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Tag</DialogTitle>
            <DialogDescription>Fill in the details to create a new tag</DialogDescription>
          </DialogHeader>
          <TagForm onSubmit={(data) => handleFormSubmit(data, false)} loading={mutations.createTag.isPending} />
        </DialogContent>
      </Dialog>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Tag</DialogTitle>
            <DialogDescription>Update the tag details</DialogDescription>
          </DialogHeader>
          <TagForm
            defaultValues={editDefaultValues}
            onSubmit={(data) => handleFormSubmit(data, true)}
            isEdit={true}
            loading={mutations.updateTag.isPending}
          />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Tag"
        description={`Are you sure you want to delete "${selectedTag?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
        loading={mutations.deleteTag.isPending}
      />
    </div>
  )
}

export default TagsPage
