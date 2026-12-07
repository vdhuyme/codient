import { useState, useCallback, useMemo, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel, FieldError } from '@/components/ui/field'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectItem } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import TreeView from '@/components/ui/tree-view'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import { useCategoryMutations, useCategoryTrees } from '@/hooks/use.categories'
import { CATEGORY_SCHEMA } from '../schema/category.schema'
import FileUpload from '@/components/ui/file-upload'
import PermissionGuard from '@/guards/permission-guard'

const NO_PARENT = 'none'

const findParentById = (tree, targetId) => {
  for (const node of tree) {
    if (node.children?.some((child) => child.id === targetId)) {
      return node
    }

    if (node.children && node.children.length > 0) {
      const parent = findParentById(node.children, targetId)
      if (parent) {
        return parent
      }
    }
  }

  return null
}

const getAllChildIds = (category, allCategories) => {
  let childIds = []
  const children = allCategories.filter((cat) => cat.parentId === category.id)
  children.forEach((child) => {
    childIds.push(child.id)
    childIds = childIds.concat(getAllChildIds(child, allCategories))
  })
  return childIds
}

const CategoryForm = ({ defaultValues, onSubmit, isEdit = false, loading = false, categories = [], parentId = null }) => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isValid }
  } = useForm({
    resolver: zodResolver(CATEGORY_SCHEMA),
    defaultValues: {
      name: '',
      description: '',
      thumbnail: '',
      icon: '📁',
      parentId,
      status: 'published',
      ...defaultValues
    },
    mode: 'onChange'
  })

  // Reset form when defaultValues change
  useEffect(() => {
    if (defaultValues) {
      reset(defaultValues)
    } else {
      reset({
        name: '',
        description: '',
        thumbnail: '',
        icon: '📁',
        parentId,
        status: 'published'
      })
    }
  }, [defaultValues, reset, parentId])

  const handleFormSubmit = async (data) => {
    onSubmit(data)
    reset()
  }

  // Get available parent categories
  const availableParentCategories = useMemo(() => {
    if (!isEdit || !defaultValues?.id) {
      return categories
    }

    const childIds = getAllChildIds(defaultValues, categories)

    // Filter out current category and its children
    return categories.filter((cat) => cat.id !== defaultValues.id && !childIds.includes(cat.id))
  }, [categories, defaultValues, isEdit])

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="flex flex-col gap-6">
      <FieldGroup>
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="category-name">
                Name <span className="text-destructive">*</span>
              </FieldLabel>
              <Input {...field} id="category-name" placeholder="Enter category name" aria-invalid={fieldState.invalid} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="description"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="category-description">
                Description <span className="text-destructive">*</span>
              </FieldLabel>
              <Input {...field} id="category-description" placeholder="Enter category description" aria-invalid={fieldState.invalid} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="thumbnail"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Thumbnail</FieldLabel>
              <FileUpload value={field.value} onChange={field.onChange} placeholder="Upload category thumbnail" />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="icon"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="category-icon">
                Icon <span className="text-destructive">*</span>
              </FieldLabel>
              <Input {...field} id="category-icon" placeholder="Enter icon emoji" aria-invalid={fieldState.invalid} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="parentId"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="category-parent">Parent Category</FieldLabel>
              <Select
                value={field.value == null ? NO_PARENT : String(field.value)}
                onValueChange={(value) =>
                  field.onChange(value === NO_PARENT ? null : availableParentCategories.find((cat) => String(cat.id) === value)?.id)
                }
              >
                <SelectTrigger id="category-parent" className="w-full" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Select parent category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value={NO_PARENT}>None</SelectItem>
                    {availableParentCategories.map((cat) => (
                      <SelectItem key={cat.id} value={String(cat.id)}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="status"
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="category-status">
                Status <span className="text-destructive">*</span>
              </FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="category-status" className="w-full" aria-invalid={fieldState.invalid}>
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

      <div className="flex justify-end gap-2 pt-4">
        <Button type="submit" disabled={!isValid || loading}>
          {loading && <Spinner data-icon="inline-start" />}
          {isEdit ? 'Update Category' : 'Create Category'}
        </Button>
      </div>
    </form>
  )
}

const flattenCategories = (tree, parentId = null) => {
  const result = []

  function traverse(nodes, currentParentId) {
    for (const node of nodes) {
      result.push({ ...node, parentId: currentParentId, children: undefined })
      if (node.children && node.children.length > 0) {
        traverse(node.children, node.id)
      }
    }
  }

  traverse(tree, parentId)
  return result
}

const CategoriesPage = () => {
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  const { data: categories = [], isLoading: categoriesLoading, error: categoriesError } = useCategoryTrees()
  const mutations = useCategoryMutations()

  const handleCreate = useCallback(() => {
    setSelectedCategory(null)
  }, [])

  const handleEdit = useCallback((category) => {
    setSelectedCategory(category)
  }, [])

  const handleDelete = useCallback((category) => {
    setSelectedCategory(category)
    setDeleteDialogOpen(true)
  }, [])

  const handleAddChild = useCallback(() => {
    setSelectedCategory(null)
  }, [])

  const handleFormSubmit = useCallback(
    async (data) => {
      try {
        if (selectedCategory) {
          await mutations.updateCategory.mutateAsync({ id: selectedCategory.id, data })
          setSelectedCategory(null)
        } else {
          await mutations.createCategory.mutateAsync(data)
        }
      } catch (error) {
        console.error('Failed to save category:', error)
      }
    },
    [selectedCategory, mutations]
  )

  const handleDeleteConfirm = useCallback(async () => {
    try {
      await mutations.deleteCategory.mutateAsync(selectedCategory.id)
      setDeleteDialogOpen(false)
      setSelectedCategory(null)
    } catch (error) {
      console.error('Failed to delete category:', error)
    }
  }, [selectedCategory, mutations])

  const editDefaultValues = useMemo(() => {
    return selectedCategory
      ? {
          id: selectedCategory.id,
          name: selectedCategory.name,
          description: selectedCategory.description,
          thumbnail: selectedCategory.thumbnail,
          icon: selectedCategory.icon,
          parentId: findParentById(categories, selectedCategory.id)?.id ?? null,
          status: selectedCategory.status
        }
      : null
  }, [selectedCategory, categories])

  if (categoriesError) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <h3 className="text-destructive text-lg font-medium">Error loading categories</h3>
          <p className="text-muted-foreground">{categoriesError.message}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold">Categories Management</h1>
          <p className="text-muted-foreground mt-2">Create, edit, and manage your blog categories</p>
        </div>

        <PermissionGuard required={'category.create'}>
          <Button onClick={handleCreate} disabled={mutations.createCategory.isPending}>
            <Plus data-icon="inline-start" />
            Create Category
          </Button>
        </PermissionGuard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Category Structure</CardTitle>
            <CardDescription>View and manage your category hierarchy</CardDescription>
          </CardHeader>
          <CardContent className="px-3">
            <TreeView
              data={categories}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onAddChild={handleAddChild}
              selectedId={selectedCategory?.id}
              loading={categoriesLoading}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{selectedCategory ? 'Edit Category' : 'Create Category'}</CardTitle>
            <CardDescription>{selectedCategory ? 'Update the category details' : 'Fill in the details to create a new category'}</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryForm
              defaultValues={editDefaultValues}
              onSubmit={handleFormSubmit}
              isEdit={!!selectedCategory}
              loading={selectedCategory ? mutations.updateCategory.isPending : mutations.createCategory.isPending}
              categories={flattenCategories(categories)}
              parentId={selectedCategory?.parentId}
            />
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Category"
        description={`Are you sure you want to delete "${selectedCategory?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={handleDeleteConfirm}
        loading={mutations.deleteCategory.isPending}
      />
    </div>
  )
}

export default CategoriesPage
