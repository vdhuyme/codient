import { useState, useMemo, useCallback } from 'react'
import { User as UserIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import ServerDataTable from '@/components/ui/server-data-table'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import { useUsers, useUserMutations } from '@/hooks/use.users'
import { convertSortingToParams } from '@/utils/convert-sorting-params'
import PermissionGuard from '@/guards/permission-guard'

const DEFAULT_PAGE_SIZE = 10
const PAGE_SIZE_OPTIONS = [10, 20, 30, 50]

const UsersPage = () => {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [sorting, setSorting] = useState([])
  const [statusDialogOpen, setStatusDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)

  const usersParams = useMemo(
    () => ({
      search: searchQuery,
      page: currentPage,
      limit: pageSize,
      ...convertSortingToParams(sorting)
    }),
    [currentPage, searchQuery, pageSize, sorting]
  )

  const { data: usersData, isLoading: usersLoading, error: usersError, isFetching: usersFetching } = useUsers(usersParams)
  const mutations = useUserMutations()

  const handleStatusToggle = useCallback((user) => {
    setSelectedUser(user)
    setStatusDialogOpen(true)
  }, [])

  const handleStatusConfirm = useCallback(async () => {
    try {
      const newStatus = selectedUser.status === 'activated' ? 'blocked' : 'activated'
      await mutations.updateUserStatus.mutateAsync({
        id: selectedUser.id,
        data: { status: newStatus }
      })
    } catch (error) {
      console.error('Failed to update user status:', error)
    } finally {
      setStatusDialogOpen(false)
    }
  }, [selectedUser, mutations])

  const handlePageSizeChange = useCallback((newPageSize) => {
    setPageSize(newPageSize)
    setCurrentPage(1)
  }, [])

  const handleSortChange = useCallback((newSorting) => {
    setSorting(newSorting)
    setCurrentPage(1)
  }, [])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <UserIcon className="text-muted-foreground size-4" />
            <span className="font-medium">{row.original.name}</span>
          </div>
        ),
        enableSorting: true
      },
      {
        accessorKey: 'email',
        header: 'Email',
        cell: ({ row }) => <div className="text-muted-foreground">{row.original.email}</div>,
        enableSorting: true
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <Badge variant={row.original.status === 'activated' ? 'default' : 'secondary'}>{row.original.status}</Badge>,
        enableSorting: true
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        cell: ({ row }) => <div className="text-muted-foreground">{new Date(row.original.createdAt).toLocaleDateString()}</div>,
        enableSorting: true
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <PermissionGuard required={'user.update'}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={row.original.status === 'activated' ? 'destructive' : 'outline'}
                    size="sm"
                    onClick={() => handleStatusToggle(row.original)}
                  >
                    {row.original.status === 'activated' ? 'Block' : 'Activate'}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{row.original.status === 'activated' ? 'Block user' : 'Activate user'}</TooltipContent>
              </Tooltip>
            </PermissionGuard>
          </div>
        )
      }
    ],
    [handleStatusToggle]
  )

  if (usersError) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-center">
          <h3 className="text-destructive text-lg font-medium">Error loading users</h3>
          <p className="text-muted-foreground">{usersError.message}</p>
        </div>
      </div>
    )
  }

  const users = usersData?.items?.flatMap((item) => item || []) || []
  const totalCount = usersData?.meta?.totalItems || 0
  const isLoading = usersLoading || usersFetching

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold">Users Management</h1>
          <p className="text-muted-foreground mt-2">View and manage user accounts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {[
          { label: 'Total Users', value: totalCount },
          { label: 'Active Users', value: users.filter((u) => u.status === 'activated').length }
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm font-medium">{stat.label}</p>
                <p className="mt-1 text-2xl font-bold">{stat.value}</p>
              </div>
              <div className="bg-primary/10 flex size-12 items-center justify-center rounded-lg">
                <UserIcon className="text-primary size-6" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>View and manage user accounts</CardDescription>
        </CardHeader>
        <CardContent>
          <ServerDataTable
            data={users}
            columns={columns}
            totalCount={totalCount}
            pageSize={pageSize}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            onSearch={setSearchQuery}
            onPageSizeChange={handlePageSizeChange}
            loading={isLoading}
            searchPlaceholder="Search users..."
            onSort={handleSortChange}
            sorting={sorting}
            onSortingChange={setSorting}
          />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={statusDialogOpen}
        onOpenChange={setStatusDialogOpen}
        title={`${selectedUser?.status === 'activated' ? 'Block' : 'Activate'} User`}
        description={`Are you sure you want to ${selectedUser?.status === 'activated' ? 'block' : 'activated'} "${selectedUser?.name}"?`}
        confirmText={selectedUser?.status === 'activated' ? 'Block' : 'Activate'}
        onConfirm={handleStatusConfirm}
        loading={mutations.updateUserStatus.isPending}
      />
    </div>
  )
}

export default UsersPage
