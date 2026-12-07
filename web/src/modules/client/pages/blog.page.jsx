import { useEffect, useState, useRef } from 'react'
import { Search, Calendar, User, Clock, ChevronRight, Filter, ChevronLeft, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDebounce } from '@/hooks/use.debounce'
import { dateFormat } from '@/utils/date'
import { useBlogPosts } from '@/hooks/use.blog.posts'
import { useBlogCategories } from '@/hooks/use.blog.categories'
import { SORT_ORDERS } from '@/utils/constants'
import LoadingOverlay from '@/components/customs/loading.overlay'
import { defaultAvatar } from '@/utils/avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'

const BlogPage = () => {
  const [activeCategoryId, setActiveCategoryId] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [sort, setSort] = useState(SORT_ORDERS.DESC)
  const [isInitialLoad, setIsInitialLoad] = useState(true)
  const observerRef = useRef()

  const debouncedSearch = useDebounce(searchInput, 500)

  const handleSearchChange = (e) => setSearchInput(e.target.value)
  const handleCategoryChange = (categoryId) => setActiveCategoryId(categoryId)

  const { data: categoryData } = useBlogCategories()
  const categories = categoryData?.items ? [{ id: null, name: 'All' }, ...categoryData.items] : []

  const {
    data: postsData = [],
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isPostsLoading,
    isError: isPostsError,
    isFetching: isPostsFetching
  } = useBlogPosts({
    searchQuery: debouncedSearch,
    sortOrder: sort,
    categoryId: activeCategoryId
  })

  const posts = postsData?.pages?.flatMap((page) => page.items)
  const totalPosts = postsData?.pages?.[0]?.meta.totalItems

  useEffect(() => {
    if (posts && posts.length >= 0) {
      setIsInitialLoad(false)
    }
  }, [posts])

  const showFullOverlay = isInitialLoad && isPostsLoading && !posts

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

  if (showFullOverlay) {
    return <LoadingOverlay />
  }

  return (
    <div className="bg-background min-h-svh">
      <div className="container mx-auto flex max-w-5xl flex-col gap-12 px-4 py-12">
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
            <h1 className="text-foreground text-4xl font-bold md:text-5xl">Blog & Insights</h1>
            <p className="text-muted-foreground mx-auto max-w-2xl">
              Explore the latest articles, tutorials, and insights on web development, design, and technology.
            </p>
          </div>

          <div className="flex w-full max-w-2xl flex-col items-center justify-between gap-4 sm:flex-row">
            <InputGroup className="max-w-md">
              <InputGroupInput type="search" placeholder="Search articles..." value={searchInput} onChange={handleSearchChange} />
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              {isPostsFetching && !isInitialLoad && (
                <InputGroupAddon align="inline-end">
                  <Spinner />
                </InputGroupAddon>
              )}
            </InputGroup>

            <div className="text-muted-foreground flex items-center gap-2 text-sm">
              <Filter className="text-primary size-4" />
              <span>Sort:</span>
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

          {categories && (
            <div className="flex flex-wrap justify-center gap-2">
              {categories.map((category, index) => (
                <Button
                  key={`${category.id}-${category.name}-${index}`}
                  size="sm"
                  variant={activeCategoryId === category.id ? 'secondary' : 'ghost'}
                  className="rounded-full"
                  onClick={() => handleCategoryChange(category.id)}
                >
                  {category.icon && <span>{category.icon}</span>}
                  {category.name}
                </Button>
              ))}
            </div>
          )}

          {debouncedSearch && (
            <p className="text-muted-foreground text-sm">
              {posts && posts.length > 0
                ? `Found ${posts.length} article${posts.length !== 1 ? 's' : ''} for "${debouncedSearch}"`
                : `No articles found for "${debouncedSearch}"`}
            </p>
          )}
        </header>

        <div className="flex flex-col gap-8">
          {isPostsFetching && !isInitialLoad && (
            <div className="text-muted-foreground flex justify-center py-12">
              <Spinner className="size-12" />
            </div>
          )}

          {posts && posts.length > 0 && (
            <>
              <div className="grid gap-8 md:grid-cols-2">
                {posts.map((post, index) => (
                  <BlogPostCard key={`${post.id}-${index}`} post={post} />
                ))}
              </div>

              <div ref={observerRef} className="flex justify-center">
                {isFetchingNextPage && (
                  <div className="text-primary flex items-center gap-2">
                    <Spinner />
                    <span className="text-sm">Loading more articles...</span>
                  </div>
                )}
                {!hasNextPage && posts.length > 0 && <p className="text-muted-foreground text-sm">You&apos;ve reached the end of articles</p>}
              </div>

              <div className="text-muted-foreground text-center text-sm">
                Showing {posts.length} of {totalPosts} articles
              </div>
            </>
          )}

          {!isPostsLoading && (!posts || posts.length === 0) && !isPostsError && (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed p-12 text-center">
              <Sparkles className="text-muted-foreground size-12" />
              <h3 className="text-foreground text-xl font-semibold">No articles found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters.</p>
            </div>
          )}

          {isPostsError && (
            <Alert variant="destructive">
              <AlertTitle>Failed to load articles</AlertTitle>
              <AlertDescription>Please try again later or check your connection.</AlertDescription>
            </Alert>
          )}
        </div>
      </div>
    </div>
  )
}

const BlogPostCard = ({ post }) => (
  <Link to={`/posts/${post.id}/${post.slug}`} className="group">
    <Card className="group-hover:border-primary/40 h-full overflow-hidden pt-0 transition-colors">
      <div className="relative h-48 overflow-hidden">
        <img src={post.thumbnail || defaultAvatar(post.title)} alt={post.title} className="size-full object-cover" />
        <Badge variant="secondary" className="absolute bottom-4 left-4">
          {post.category.name}
        </Badge>
      </div>

      <CardHeader>
        <CardTitle className="group-hover:text-primary text-xl font-bold transition-colors">{post.title}</CardTitle>
        <CardDescription className="line-clamp-4">{post.excerpt}</CardDescription>
      </CardHeader>

      <CardContent className="text-muted-foreground mt-auto flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1">
          <User className="size-3" />
          <span>{post.author.name}</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="size-3" />
          <span>{dateFormat(post.createdAt)}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="size-3" />
          <span>{post.readTime} minute(s)</span>
        </div>
      </CardContent>

      <CardFooter className="text-primary gap-1 text-sm font-medium">
        Read More <ChevronRight className="size-4" />
      </CardFooter>
    </Card>
  </Link>
)

export default BlogPage
