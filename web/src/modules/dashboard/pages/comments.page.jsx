import { useState, useMemo, useCallback } from 'react'
import { MessageSquare, Edit, Trash2 } from 'lucide-react'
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
import { useComments, useCommentMutations } from '@/hooks/use.comments'
import { convertSortingToParams } from '@/utils/convert-sorting-params'
import { COMMENT_SCHEMA } from '../schema/comment.schema'
import PermissionGuard from '@/guards/permission-guard'

const DEFAULT_PAGE_SIZE = 10
const PAGE_SIZE_OPTIONS = [10, 20, 30, 50]

const CommentForm = ({ defaultValues, onSubmit, loading = false }) => {
  const {
    control,
    handleSubmit,
    formState: { isValid }
  } = useForm({
    resolver: zodResolver(COMMENT_SCHEMA),
    defaultValues: {
      content: '',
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
            name="content"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="comment-content">
                  Content <span className="text-destructive">*</span>
                </FieldLabel>
                <Input {...field} id="comment-content" placeholder="Enter comment content" aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="status"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="comment-status">
                  Status <span className="text-destructive">*</span>
                </FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="comment-status" className="w-full" aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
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
          Update Comment
        </Button>
      </DialogFooter>
    </form>
  )
}

const CommentsPage = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [sorting, setSorting] = useState([])

  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedComment, setSelectedComment] = useState(null)

  const commentsParams = useMemo(
    () => ({
      search: searchQuery,
      page: currentPage,
      limit: pageSize,
      ...convertSortingToParams(sorting)
    }),
    [currentPage, searchQuery, pageSize, sorting]
  )

  const { data: commentsData, isLoading: commentsLoading, error: commentsError, isFetching: commentsFetching } = useComments(commentsParams)
  const mutations = useCommentMutations()

  const handleEdit = useCallback((comment) => {
    setSelectedComment(comment)
    setEditDialogOpen(true)
  }, [])

  const handleDelete = useCallback((comment) => {
    setSelectedComment(comment)
    setDeleteDialogOpen(true)
  }, [])

  const handleFormSubmit = useCallback(
    async (data) => {
      try {
        await mutations.updateComment.mutateAsync({ id: selectedComment.id, data })
        setEditDialogOpen(false)
      } catch (error) {
        console.error('Failed to update comment:', error)
      }
    },
    [selectedComment, mutations]
  )

  const handleDeleteConfirm = useCallback(async () => {
    try {
      await mutations.deleteComment.mutateAsync(selectedComment.id)
      setDeleteDialogOpen(false)
    } catch (error) {
      console.error('Failed to delete comment:', error)
    }
  }, [selectedComment, mutations])

  const handlePageSizeChange = useCallback((newPageSize) => {
    setPageSize(newPageSize)
    setCurrentPage(1)
  }, [])

  const handleSortChange = useCallback((newSorting) => {
    setSorting(newSorting)
    setCurrentPage(1)
  }, [])

  const handleStatusToggle = useCallback(
    async (comment) => {
      try {
        const newStatus = comment.status === 'published' ? 'pending' : 'published'
        await mutations.updateComment.mutateAsync({
          id: comment.id,
          data: { content: comment.content, status: newStatus }
        })
      } catch (error) {
        console.error('Failed to toggle comment status:', error)
      }
    },
    [mutations]
  )

  const editDefaultValues = useMemo(() => {
    return selectedComment
      ? {
          content: selectedComment.content,
          status: selectedComment.status
        }
      : undefined
  }, [selectedComment])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'content',
        header: 'Content',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <MessageSquare className="text-muted-foreground size-4" />
            <span className="font-medium">{row.original.content}</span>
          </div>
        ),
        enableSorting: true
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <PermissionGuard required={'comment.update'}>
              <Badge asChild variant={row.original.status === 'published' ? 'default' : 'secondary'}>
                <button type="button" className="cursor-pointer hover:opacity-80" onClick={() => handleStatusToggle(row.original)}>
                  {row.original.status}
                </button>
              </Badge>
            </PermissionGuard>
          </div>
        ),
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
            <PermissionGuard required={'comment.update'}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Edit comment" onClick={() => handleEdit(row.original)}>
                    <Edit />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit comment</TooltipContent>
              </Tooltip>
            </PermissionGuard>

            <PermissionGuard required={'comment.delete'}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete comment"
                    className="text-destructive"
                    onClick={() => handleDelete(row.original)}
                  >
                    <Trash2 />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete comment</TooltipContent>
              </Tooltip>
            </PermissionGuard>
          </div>
        )
      }
    ],
    [handleEdit, handleDelete, handleStatusToggle]
  )

  if (commentsError) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <h3 className="text-destructive text-lg font-medium">Error loading comments</h3>
          <p className="text-muted-foreground">{commentsError.message}</p>
        </div>
      </div>
    )
  }

  const comments = commentsData?.items?.flatMap((item) => item || []) || []
  const totalCount = commentsData?.meta?.totalItems || 0
  const isLoading = commentsLoading || commentsFetching

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold">Comments Management</h1>
          <p className="text-muted-foreground mt-2">View and manage blog comments</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[
          { label: 'Total Comments', value: totalCount },
          { label: 'Published Comments', value: comments.filter((c) => c.status === 'published').length }
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold">{stat.value}</p>
              </div>
              <div className="bg-primary/10 flex size-12 items-center justify-center rounded-lg">
                <MessageSquare className="text-primary size-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Comments</CardTitle>
          <CardDescription>View and manage blog comments</CardDescription>
        </CardHeader>
        <CardContent>
          <ServerDataTable
            data={comments}
            columns={columns}
            totalCount={totalCount}
            pageSize={pageSize}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onSearch={setSearchQuery}
            onPageSizeChange={handlePageSizeChange}
            loading={isLoading}
            searchPlaceholder="Search comments..."
            onSort={handleSortChange}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </CardContent>
      </Card>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Comment</DialogTitle>
            <DialogDescription>Update the comment content and status</DialogDescription>
          </DialogHeader>
          <CommentForm defaultValues={editDefaultValues} onSubmit={handleFormSubmit} loading={mutations.updateComment.isPending} />
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Comment"
        description={`Are you sure you want to delete this comment? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
        loading={mutations.deleteComment.isPending}
      />
    </div>
  )
}

export default CommentsPage
