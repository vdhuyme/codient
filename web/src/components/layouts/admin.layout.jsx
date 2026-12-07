import { useState } from 'react'
import { Bell, FolderKanban, Globe, Home, Layers2, LogOut, Moon, MessageCircle, Notebook, Search, Sun, Tag, User, Users } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger
} from '@/components/ui/sidebar'
import { useAuthStore } from '@/stores/auth.store'
import { useAuthorizeStore } from '@/stores/authorize.store'
import { useUiStore } from '@/stores/ui.store'

const menuItems = [
  { id: 'stats', label: 'Stats', icon: Home, path: '/admin/stats', permission: 'stats.ga4' },
  { id: 'categories', label: 'Categories', icon: Layers2, path: '/admin/categories', permission: 'category.read' },
  { id: 'tags', label: 'Tags', icon: Tag, path: '/admin/tags', permission: 'tag.read' },
  { id: 'posts', label: 'Posts', icon: Notebook, path: '/admin/posts', permission: 'post.read' },
  { id: 'projects', label: 'Projects', icon: FolderKanban, path: '/admin/projects', permission: 'project.read' },
  { id: 'comments', label: 'Comments', icon: MessageCircle, path: '/admin/comments', permission: 'comment.read' },
  { id: 'users', label: 'Users', icon: Users, path: '/admin/users', permission: 'user.read' }
]

const AdminLayout = () => {
  const [searchOpen, setSearchOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const queryClient = useQueryClient()
  const user = useAuthorizeStore((state) => state.user)
  const hasPermission = useAuthorizeStore((state) => state.hasPermission)
  const visibleItems = menuItems.filter((item) => !item.permission || hasPermission(item.permission))
  const setUser = useAuthorizeStore((state) => state.setUser)
  const logout = useAuthStore((state) => state.logout)
  const theme = useUiStore((state) => state.theme)
  const toggleTheme = useUiStore((state) => state.toggleTheme)

  const handleLogout = () => {
    logout()
    setUser(null)
    queryClient.clear()
    navigate('/login')
  }

  const go = (path) => {
    setSearchOpen(false)
    navigate(path)
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Link to="/admin/stats" className="px-2 py-1 text-lg font-bold uppercase">
            Huy D. Vo
          </Link>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {visibleItems.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton asChild isActive={pathname.startsWith(item.path)} className="h-10 gap-3 text-[15px] [&>svg]:size-5">
                      <NavLink to={item.path}>
                        <item.icon />
                        <span>{item.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild size="lg" className="py-0">
                <NavLink to="/admin/profile" className="gap-3">
                  <Avatar className="size-8">
                    <AvatarFallback>
                      <User />
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 truncate text-sm font-medium">{user?.name}</p>
                    <p className="text-muted-foreground m-0 truncate text-xs">{user?.email}</p>
                  </div>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-w-0">
        <header className="flex h-14 items-center gap-2 border-b px-2 sm:px-4">
          <SidebarTrigger />
          <Button
            variant="outline"
            className="text-muted-foreground min-w-0 flex-1 justify-start sm:max-w-sm sm:flex-none sm:basis-full"
            onClick={() => setSearchOpen(true)}
          >
            <Search data-icon="inline-start" />
            Search...
          </Button>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <Button variant="ghost" size="icon" title="View website" className="hidden sm:inline-flex" asChild>
              <Link to="/">
                <Globe />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" title="Toggle theme" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun /> : <Moon />}
            </Button>
            <Button variant="ghost" size="icon" title="Notifications" onClick={() => toast.error('This feature is under development.')}>
              <Bell />
            </Button>
            <Button variant="ghost" size="icon" title="Sign out" onClick={() => setLogoutOpen(true)}>
              <LogOut />
            </Button>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </SidebarInset>

      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen} title="Go to" description="Jump to a section">
        <CommandInput placeholder="Search pages..." />
        <CommandList className="scrollbar-hide">
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Pages">
            {visibleItems.map((item) => (
              <CommandItem key={item.id} value={item.label} onSelect={() => go(item.path)}>
                <item.icon />
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Sign out"
        description="Are you sure you want to sign out?"
        confirmText="Sign out"
        onConfirm={handleLogout}
      />
    </SidebarProvider>
  )
}

export default AdminLayout
