import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import PrivateRoute from './routes/private'
import PublicRoute from './routes/public'
import PermissionRoute from './routes/permission'
import AuthLayout from '@/components/layouts/auth.layout'
import AdminLayout from '@/components/layouts/admin.layout'
import ClientLayout from '@/components/layouts/client.layout'
import NotFoundPage from '@/modules/error/pages/not.found.page'
import HomePage from '@/modules/client/pages/home.page'
import LoginPage from '@/modules/auth/pages/login.page'
import ResumePage from '@/modules/client/pages/resume.page'
import BlogPage from '@/modules/client/pages/blog.page'
import BlogDetailPage from '@/modules/client/pages/blog.detail.page'
import ProjectsPage from '@/modules/client/pages/projects.page'
import ProjectDetailPage from '@/modules/client/pages/project.detail.page'
import RegisterPage from '@/modules/auth/pages/register.page'
import ForgotPasswordPage from '@/modules/auth/pages/forgot.password.page'
import StatsPage from '@/modules/dashboard/pages/stats.page'
import PostsPage from '@/modules/dashboard/pages/posts.page'
import DashboardProjectsPage from '@/modules/dashboard/pages/projects.page'
import CategoriesPage from '@/modules/dashboard/pages/categories.page'
import CommentsPage from '@/modules/dashboard/pages/comments.page'
import ProfilePage from '@/modules/dashboard/pages/profile.page'
import TagsPage from '@/modules/dashboard/pages/tags.page'
import UserPage from '@/modules/dashboard/pages/users.page'
import GoogleCallback from '@/modules/auth/pages/google.callback'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { useMe } from '@/hooks/use.auth'
import { useUiStore } from '@/stores/ui.store'

const ScrollToTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

const ThemeSync = () => {
  const theme = useUiStore((state) => state.theme)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])
  return null
}

const App = () => {
  useMe()

  return (
    <TooltipProvider>
      <Router>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route element={<PublicRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/auth/google/callback" element={<GoogleCallback />} />
            </Route>
          </Route>

          <Route element={<PrivateRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route
                path="stats"
                element={
                  <PermissionRoute permission="stats.ga4">
                    <StatsPage />
                  </PermissionRoute>
                }
              />
              <Route
                path="posts"
                element={
                  <PermissionRoute permission="post.read">
                    <PostsPage />
                  </PermissionRoute>
                }
              />
              <Route
                path="projects"
                element={
                  <PermissionRoute permission="project.read">
                    <DashboardProjectsPage />
                  </PermissionRoute>
                }
              />
              <Route
                path="categories"
                element={
                  <PermissionRoute permission="category.read">
                    <CategoriesPage />
                  </PermissionRoute>
                }
              />
              <Route
                path="comments"
                element={
                  <PermissionRoute permission="comment.read">
                    <CommentsPage />
                  </PermissionRoute>
                }
              />
              <Route path="profile" element={<ProfilePage />} />
              <Route
                path="tags"
                element={
                  <PermissionRoute permission="tag.read">
                    <TagsPage />
                  </PermissionRoute>
                }
              />
              <Route
                path="users"
                element={
                  <PermissionRoute permission="user.read">
                    <UserPage />
                  </PermissionRoute>
                }
              />
            </Route>
          </Route>

          <Route element={<ClientLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/posts" element={<BlogPage />} />
            <Route path="/posts/:id/:slug" element={<BlogDetailPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id/:slug" element={<ProjectDetailPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        <ScrollToTop />
        <ThemeSync />
        <Toaster position="top-right" />
      </Router>
    </TooltipProvider>
  )
}

export default App
