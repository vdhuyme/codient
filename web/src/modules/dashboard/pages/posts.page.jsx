import { useState, useMemo, useCallback } from 'react'
import { Plus, Edit, Trash2, Calendar, Clock, Tag, Folder, FileText, CheckCircle } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { Field, FieldGroup, FieldLabel, FieldDescription, FieldError } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import ServerDataTable from '@/components/ui/server-data-table'
import MultiSelect from '@/components/ui/multi-select'
import FileUpload from '@/components/ui/file-upload'
import ImageGallery from '@/components/ui/image-gallery'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import BlockNoteEditor from '@/components/ui/block-note-editor'
import { usePosts, usePostMutations, DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from '@/hooks/use.posts'
import { useCategoryOptions } from '@/hooks/use.categories'
import { useTagOptions } from '@/hooks/use.tags'
import { convertSortingToParams } from '@/utils/convert-sorting-params'
import { POST_SCHEMA } from '../schema/post.schema'
import PermissionGuard from '@/guards/permission-guard'
import { defaultAvatar } from '@/utils/avatar'

const STATUS_OPTIONS = [
  { value: 'published', label: 'Published' },
  { value: 'blocked', label: 'Blocked' }
]

const PostForm = ({ defaultValues, onSubmit, isEdit = false, loading = false }) => {
  const { options: categories, isLoading: categoriesLoading } = useCategoryOptions()
  const { options: tags, isLoading: tagsLoading } = useTagOptions()

  const {
    control,
    handleSubmit,
    formState: { isValid },
    watch
  } = useForm({
    resolver: zodResolver(POST_SCHEMA),
    defaultValues: {
      title: '',
      excerpt: '',
      content: '',
      thumbnail: null,
      readTime: '',
      categoryId: '',
      tagIds: [],
      status: 'published',
      ...defaultValues
    },
    mode: 'onChange'
  })

  const watchedTitle = watch('title')
  const watchedExcerpt = watch('excerpt')
  const watchedContent = watch('content')

  const isFormLoading = loading || categoriesLoading || tagsLoading

  const handleFormSubmit = async (data) => {
    const formattedData = {
      ...data,
      tagIds: data.tagIds.map((id) => Number(id))
    }

    onSubmit(formattedData)
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="flex min-h-0 flex-col gap-4">
      <DialogBody>
        <FieldGroup className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Controller
            name="title"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                <FieldLabel htmlFor="post-title">
                  Title <span className="text-destructive">*</span>
                </FieldLabel>
                <Input {...field} id="post-title" aria-invalid={fieldState.invalid} placeholder="Enter post title" />
                <FieldDescription>{watchedTitle?.length || 0}/200 characters</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="excerpt"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                <FieldLabel htmlFor="post-excerpt">
                  Excerpt <span className="text-destructive">*</span>
                </FieldLabel>
                <Textarea {...field} id="post-excerpt" aria-invalid={fieldState.invalid} placeholder="Brief description of the post" rows={3} />
                <FieldDescription>{watchedExcerpt?.length || 0}/500 characters</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="content"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="min-w-0 md:col-span-2">
                <FieldLabel>
                  Content <span className="text-destructive">*</span>
                </FieldLabel>
                <BlockNoteEditor value={field.value} onChange={field.onChange} placeholder="Write your post content here..." />
                <FieldDescription>{watchedContent?.length || 0} characters (minimum 50)</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="thumbnail"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="order-first md:order-none md:col-span-2">
                <FieldLabel>Thumbnail</FieldLabel>
                <FileUpload value={field.value} onChange={field.onChange} placeholder="Upload post thumbnail" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="readTime"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="post-read-time">
                  Read Time (minutes) <span className="text-destructive">*</span>
                </FieldLabel>
                <Input {...field} id="post-read-time" aria-invalid={fieldState.invalid} type="number" placeholder="5" min="1" max="999" />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="categoryId"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="post-category">
                  Category <span className="text-destructive">*</span>
                </FieldLabel>
                <Select value={field.value?.toString()} onValueChange={field.onChange} disabled={categoriesLoading}>
                  <SelectTrigger id="post-category" aria-invalid={fieldState.invalid} className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {categories.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="tagIds"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>
                  Tags <span className="text-destructive">*</span>
                </FieldLabel>
                <MultiSelect options={tags} value={field.value} onChange={field.onChange} placeholder="Select tags" loading={tagsLoading} />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            name="status"
            control={control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="post-status">
                  Status <span className="text-destructive">*</span>
                </FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="post-status" aria-invalid={fieldState.invalid} className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </FieldGroup>
      </DialogBody>

      <DialogFooter>
        <Button type="submit" disabled={!isValid || isFormLoading}>
          {isFormLoading && <Spinner data-icon="inline-start" />}
          {isEdit ? 'Update Post' : 'Create Post'}
        </Button>
      </DialogFooter>
    </form>
  )
}

const PostsPage = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [sorting, setSorting] = useState([])

  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedPost, setSelectedPost] = useState(null)

  const postsParams = useMemo(
    () => ({
      search: searchQuery,
      page: currentPage,
      limit: pageSize,
      ...convertSortingToParams(sorting)
    }),
    [currentPage, searchQuery, pageSize, sorting]
  )

  const { data: postsData, isLoading: postsLoading, error: postsError, isFetching: postsFetching } = usePosts(postsParams)
  const mutations = usePostMutations()

  const handleCreate = useCallback(() => {
    setSelectedPost(null)
    setCreateDialogOpen(true)
  }, [])

  const handleEdit = useCallback((post) => {
    setSelectedPost(post)
    setEditDialogOpen(true)
  }, [])

  const handleDelete = useCallback((post) => {
    setSelectedPost(post)
    setDeleteDialogOpen(true)
  }, [])

  const handleFormSubmit = useCallback(
    async (data, isEdit = false) => {
      try {
        if (isEdit && selectedPost) {
          await mutations.updatePost.mutateAsync({ id: selectedPost.id, data })
          setEditDialogOpen(false)
        } else {
          await mutations.createPost.mutateAsync(data)
          setCreateDialogOpen(false)
        }
      } catch (error) {
        console.error('Failed to save post:', error)
      }
    },
    [selectedPost, mutations]
  )

  const handleDeleteConfirm = useCallback(async () => {
    try {
      await mutations.deletePost.mutateAsync(selectedPost.id)
      setDeleteDialogOpen(false)
    } catch (error) {
      console.error('Failed to delete post:', error)
    }
  }, [selectedPost, mutations])

  const handlePageSizeChange = useCallback((newPageSize) => {
    setPageSize(newPageSize)
    setCurrentPage(1)
  }, [])

  const handleSortChange = useCallback((newSorting) => {
    setSorting(newSorting)
    setCurrentPage(1)
  }, [])

  const editDefaultValues = useMemo(() => {
    return selectedPost
      ? {
          title: selectedPost.title,
          excerpt: selectedPost.excerpt,
          content: selectedPost.content,
          thumbnail: selectedPost.thumbnail,
          status: selectedPost.status,
          readTime: selectedPost.readTime?.toString(),
          categoryId: selectedPost.category.id?.toString(),
          tagIds: selectedPost.tags?.map(({ id }) => id.toString()) || []
        }
      : undefined
  }, [selectedPost])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'thumbnail',
        header: 'Thumbnail',
        cell: ({ row }) => (
          <div className="bg-muted h-12 w-16 overflow-hidden rounded-lg">
            <ImageGallery>
              <img src={row.original.thumbnail || defaultAvatar(row.original.title)} alt={row.original.title} className="size-full object-cover" />
            </ImageGallery>
          </div>
        ),
        enableSorting: false
      },
      {
        accessorKey: 'title',
        header: 'Title',
        cell: ({ row }) => (
          <div className="max-w-xs">
            <h4 className="text-foreground truncate font-medium">{row.original.title}</h4>
            <p className="text-muted-foreground truncate text-sm">{row.original.excerpt}</p>
          </div>
        ),
        enableSorting: true
      },
      {
        accessorKey: 'category',
        header: 'Category',
        cell: ({ row }) => {
          return (
            <Badge variant="secondary">
              <Folder data-icon="inline-start" />
              {row.original?.category?.name || 'Unknown'}
            </Badge>
          )
        },
        enableSorting: false
      },
      {
        accessorKey: 'tags',
        header: 'Tags',
        cell: ({ row }) => {
          return (
            <div className="flex flex-wrap gap-1">
              {row.original.tags?.slice(0, 2).map((tag, index) => (
                <Badge key={`tag-${tag.value}-${index}`} variant="default">
                  <Tag data-icon="inline-start" />
                  {tag.name}
                </Badge>
              ))}
              {row.original.tags?.length > 2 && <Badge variant="secondary">+ {row.original.tags.length - 2}</Badge>}
            </div>
          )
        },
        enableSorting: false
      },
      {
        accessorKey: 'readTime',
        header: 'Read Time',
        cell: ({ row }) => (
          <div className="text-muted-foreground flex items-center gap-1">
            <Clock className="size-4" />
            {row.original.readTime} min
          </div>
        ),
        enableSorting: true
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <Badge variant={row.original.status === 'published' ? 'default' : 'secondary'}>{row.original.status}</Badge>
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        cell: ({ row }) => (
          <div className="text-muted-foreground flex items-center gap-1">
            <Calendar className="size-4" />
            {new Date(row.original.createdAt).toLocaleDateString()}
          </div>
        ),
        enableSorting: true
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <PermissionGuard required={'post.update'}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(row.original)}>
                    <Edit />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit post</TooltipContent>
              </Tooltip>
            </PermissionGuard>

            <PermissionGuard required={'post.delete'}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(row.original)}>
                    <Trash2 />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete post</TooltipContent>
              </Tooltip>
            </PermissionGuard>
          </div>
        )
      }
    ],
    [handleEdit, handleDelete]
  )

  if (postsError) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <h3 className="text-destructive text-lg font-medium">Error loading posts</h3>
          <p className="text-muted-foreground">{postsError.message}</p>
        </div>
      </div>
    )
  }

  const posts = postsData?.items?.flatMap((item) => item || []) || []
  const totalCount = postsData?.meta?.totalItems || 0
  const isLoading = postsLoading || postsFetching

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-foreground text-3xl font-bold">Posts Management</h1>
          <p className="text-muted-foreground mt-2">Create, edit, and manage your blog posts</p>
        </div>

        <div className="flex items-center gap-3">
          <PermissionGuard required={'post.create'}>
            <Button onClick={handleCreate} disabled={mutations.createPost.isPending}>
              <Plus data-icon="inline-start" />
              Create Post
            </Button>
          </PermissionGuard>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {[
          {
            label: 'Total Posts',
            value: totalCount,
            icon: FileText
          },
          {
            label: 'Published',
            value: posts.filter((p) => p.status === 'published').length,
            icon: CheckCircle
          }
        ].map((stat) => {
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

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Posts</CardTitle>
          <CardDescription>Manage and organize your blog posts</CardDescription>
        </CardHeader>
        <CardContent>
          <ServerDataTable
            data={posts}
            columns={columns}
            totalCount={totalCount}
            pageSize={pageSize}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onSearch={setSearchQuery}
            onPageSizeChange={handlePageSizeChange}
            loading={isLoading}
            searchPlaceholder="Search posts..."
            onSort={handleSortChange}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Create New Post</DialogTitle>
            <DialogDescription>Fill in the details to create a new blog post</DialogDescription>
          </DialogHeader>
          <PostForm onSubmit={(data) => handleFormSubmit(data, false)} loading={mutations.createPost.isPending} />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Edit Post</DialogTitle>
            <DialogDescription>Update the post details</DialogDescription>
          </DialogHeader>
          <PostForm
            defaultValues={editDefaultValues}
            onSubmit={(data) => handleFormSubmit(data, true)}
            isEdit={true}
            loading={mutations.updatePost.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Post"
        description={`Are you sure you want to delete "${selectedPost?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
        loading={mutations.deletePost.isPending}
      />
    </div>
  )
}

export default PostsPage
