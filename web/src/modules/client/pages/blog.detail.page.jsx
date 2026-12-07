import {
  Calendar,
  User,
  Clock,
  Facebook,
  Linkedin,
  LinkIcon,
  ChevronLeft,
  SendHorizonal,
  FlagIcon,
  Twitter,
  ChevronDown,
  ChevronUp
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { dateFormat } from '@/utils/date'
import { useBlogDetail } from '@/hooks/use.blog.detail'
import { usePublishedComments, usePublishedCommentMutations } from '@/hooks/use.published.comments'
import { toast } from 'sonner'
import NotFoundPage from '@/modules/error/pages/not.found.page'
import LoadingOverlay from '@/components/customs/loading.overlay'
import { useState } from 'react'
import { COMMENT_SCHEMA } from '../schema/comment.schema'
import { useAuthStore } from '@/stores/auth.store'
import { defaultAvatar } from '@/utils/avatar'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import ImageGallery from '@/components/ui/image-gallery'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'

const RICH_TEXT_CLASS =
  'max-w-full overflow-x-auto break-words leading-7 text-foreground [&>*+*]:mt-4 [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:text-xl [&_h3]:font-semibold [&_img]:rounded-lg [&_ol]:list-decimal [&_ol]:pl-6 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-4 [&_ul]:list-disc [&_ul]:pl-6'

const BlogDetailPage = () => {
  const { id } = useParams()
  const [commentPage, setCommentPage] = useState(1)
  const [commentSort, setCommentSort] = useState({ sortBy: 'createdAt', orderBy: 'DESC' })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(COMMENT_SCHEMA)
  })

  const { post, relatedPosts = [], isLoading } = useBlogDetail(id)
  const { data: commentsData, isLoading: commentsLoading } = usePublishedComments(id, {
    page: commentPage,
    limit: 5,
    ...commentSort
  })
  const { createComment } = usePublishedCommentMutations(id)

  const isAuthenticated = useAuthStore((s) => !!s.accessToken)
  const navigate = useNavigate()
  const signedIn = () => {
    if (!isAuthenticated) {
      toast.error('Sign in to comment!')
      return navigate('/login')
    }
  }

  const handleSubmitComment = async (data) => {
    try {
      await createComment.mutateAsync({ content: data.content, id })
      reset()
    } catch (error) {
      console.error('Failed to submit comment:', error)
    }
  }

  const handleSortChange = () => {
    setCommentSort((prev) => ({
      sortBy: 'createdAt',
      orderBy: prev.orderBy === 'DESC' ? 'ASC' : 'DESC'
    }))
    setCommentPage(1)
  }

  const postUrl = typeof window !== 'undefined' ? window.location.href : ''

  if (isLoading) {
    return <LoadingOverlay />
  }

  if (!post) {
    return <NotFoundPage />
  }

  return (
    <div className="bg-background min-h-svh">
      <div className="container mx-auto flex max-w-4xl flex-col gap-12 px-4 py-12">
        <div>
          <Button variant="link" asChild className="px-0">
            <Link to="/posts">
              <ChevronLeft data-icon="inline-start" />
              Back to Blog
            </Link>
          </Button>
        </div>

        <header className="flex flex-col items-start gap-4">
          <Badge variant="secondary">{post?.category.name}</Badge>
          <h1 className="text-foreground text-3xl font-bold md:text-4xl lg:text-5xl">{post?.title}</h1>
          <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <User className="text-primary size-4" />
              <span>{post?.author.name}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="text-primary size-4" />
              <span>{dateFormat(post?.createdAt || new Date())}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="text-primary size-4" />
              <span>{post?.readTime} minute(s)</span>
            </div>
          </div>
        </header>

        <div className="flex flex-col gap-8">
          <Card>
            <CardContent>
              <ImageGallery>
                <article className={RICH_TEXT_CLASS} dangerouslySetInnerHTML={{ __html: post?.content }} />
              </ImageGallery>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tags</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {post?.tags.map((tag, index) => (
                <Badge key={`tag-${index}`} variant="outline">
                  {tag?.name}
                </Badge>
              ))}
            </CardContent>

            <Separator />

            <CardHeader>
              <CardTitle className="text-lg">Share this article</CardTitle>
            </CardHeader>
            <CardContent className="flex gap-2">
              <SocialShareButton type="facebook" url={postUrl} icon={<Facebook />} />
              <SocialShareButton type="linkedin" url={postUrl} icon={<Linkedin />} />
              <SocialShareButton type="twitter" url={postUrl} icon={<Twitter />} />
              <SocialShareButton type="copy" url={postUrl} icon={<LinkIcon />} />
            </CardContent>

            <Separator />

            <CardHeader>
              <CardTitle className="text-lg">About the Author</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
              <ImageGallery>
                <Avatar className="size-16 border">
                  <AvatarImage
                    src={
                      post?.author.avatar ||
                      `https://ui-avatars.com/api/?background=0D8ABC&color=fff&name=${post?.author.name}&bold=true&background=random`
                    }
                    alt={post?.author.name}
                  />
                  <AvatarFallback>{post?.author.name?.charAt(0)}</AvatarFallback>
                </Avatar>
              </ImageGallery>
              <div>
                <h4 className="text-primary font-medium">{post?.author.name}</h4>
                <p className="text-muted-foreground text-sm">{post?.author.email}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <section className="flex flex-col gap-6">
          <h2 className="text-foreground text-2xl font-bold">Related Articles</h2>
          <div className="scrollbar-hide overflow-x-auto pb-4">
            <div className="flex min-w-[20rem] gap-6">
              {relatedPosts.length > 0 ? (
                relatedPosts?.map((post, index) => (
                  <div key={`${post.id}-${index}`} className="w-72 flex-none">
                    <RelatedPostCard post={post} />
                  </div>
                ))
              ) : (
                <div className="text-muted-foreground text-center font-semibold">Not found related posts</div>
              )}
            </div>
          </div>
        </section>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold">Comments</CardTitle>
            <Button variant="ghost" size="sm" onClick={handleSortChange}>
              Sort by Date
              {commentSort.orderBy === 'DESC' ? <ChevronDown data-icon="inline-end" /> : <ChevronUp data-icon="inline-end" />}
            </Button>
          </CardHeader>

          <CardContent className="flex flex-col gap-6">
            {commentsData?.items?.map((comment, index) => (
              <CommentCard
                key={`comment-${index}`}
                user={comment?.user?.name}
                date={comment.createdAt}
                content={comment.content}
                avatar={
                  comment?.user?.avatar ??
                  `https://ui-avatars.com/api/?background=0D8ABC&color=fff&name=${comment?.user?.name}&bold=true&background=random`
                }
              />
            ))}

            {commentsLoading && (
              <div className="text-primary flex justify-center py-4">
                <Spinner className="size-6" />
              </div>
            )}

            {commentsData?.meta && commentsData.meta.totalPages > 1 && (
              <CommentPagination
                currentPage={commentsData.meta.currentPage}
                totalPages={commentsData.meta.totalPages}
                onPageChange={setCommentPage}
              />
            )}
          </CardContent>

          <Separator />

          <CardContent>
            <form onSubmit={handleSubmit(handleSubmitComment)}>
              <FieldGroup>
                <h3 className="text-foreground text-lg font-medium">Leave a comment</h3>
                <Field data-invalid={!!errors.content} data-disabled={!isAuthenticated}>
                  <FieldLabel htmlFor="content">Your Comment</FieldLabel>
                  <Textarea
                    id="content"
                    rows={4}
                    disabled={!isAuthenticated}
                    placeholder={isAuthenticated ? 'Share your thoughts...' : 'Sign in to comment'}
                    aria-invalid={!!errors.content}
                    {...register('content')}
                  />
                  <FieldError errors={[errors.content]} />
                </Field>
                <div>
                  <Button onClick={() => signedIn()} disabled={createComment.isPending} type="submit">
                    {createComment.isPending && <Spinner data-icon="inline-start" />}
                    Post Comment
                    {!createComment.isPending && <SendHorizonal data-icon="inline-end" />}
                  </Button>
                </div>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

const CommentPagination = ({ currentPage, totalPages, onPageChange }) => {
  // ponytail: renders every page link; fine for small comment counts, add PaginationEllipsis windowing if totalPages grows large.
  const goTo = (page) => (event) => {
    event.preventDefault()
    if (page >= 1 && page <= totalPages && page !== currentPage) onPageChange(page)
  }

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#" aria-disabled={currentPage <= 1} onClick={goTo(currentPage - 1)} />
        </PaginationItem>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <PaginationItem key={page}>
            <PaginationLink href="#" isActive={page === currentPage} onClick={goTo(page)}>
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href="#" aria-disabled={currentPage >= totalPages} onClick={goTo(currentPage + 1)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}

const SocialShareButton = ({ icon, type, url }) => {
  const shareHandlers = {
    facebook: (url) => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank'),
    linkedin: (url) => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank'),
    twitter: (url) => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}`, '_blank'),
    copy: (url) => {
      navigator.clipboard.writeText(url)
      toast.success('Link copied to clipboard!')
    }
  }

  const handleClick = () => {
    const handler = shareHandlers[type]
    if (handler) handler(url)
  }

  return (
    <Button variant="outline" size="icon" className="rounded-full" aria-label={`Share via ${type}`} onClick={handleClick}>
      {icon}
    </Button>
  )
}

const RelatedPostCard = ({ post }) => (
  <Link to={`/posts/${post.id}/${post.slug}`} className="group">
    <Card className="group-hover:border-primary/40 h-full gap-4 overflow-hidden pt-0 transition-colors">
      <div className="relative h-40 overflow-hidden">
        <img src={post.thumbnail || defaultAvatar(post.title)} alt={post.title} className="size-full object-cover" />
        <Badge variant="secondary" className="absolute bottom-3 left-3">
          {post.category.name}
        </Badge>
      </div>
      <CardHeader className="px-4">
        <CardTitle className="group-hover:text-primary font-bold transition-colors">{post.title}</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground mt-auto flex items-center justify-between px-4 text-xs">
        <div className="flex items-center gap-1">
          <Calendar className="size-3" />
          <span>{dateFormat(post.createdAt)}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="size-3" />
          <span>{post.readTime} minute(s)</span>
        </div>
      </CardContent>
    </Card>
  </Link>
)

const CommentCard = ({ user, date, content, avatar }) => (
  <div className="flex flex-col gap-2 border-b pb-6 last:border-0 last:pb-0">
    <div className="flex items-start gap-3">
      <ImageGallery>
        <Avatar className="size-10">
          <AvatarImage src={avatar} alt={user} />
          <AvatarFallback>{user?.charAt(0)}</AvatarFallback>
        </Avatar>
      </ImageGallery>
      <div>
        <h4 className="text-foreground font-medium">{user}</h4>
        <p className="text-muted-foreground text-xs">{dateFormat(date)}</p>
      </div>
    </div>
    <p className="text-muted-foreground text-sm">{content}</p>
    <div>
      <Button variant="ghost" size="xs" className="text-destructive" onClick={() => toast.error('This feature is under development')}>
        Report
        <FlagIcon data-icon="inline-end" />
      </Button>
    </div>
  </div>
)

export default BlogDetailPage
