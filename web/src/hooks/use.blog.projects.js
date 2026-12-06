import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { getPublishedProject, getPublishedProjects } from '@/api/published.project'
import { SORT_FIELDS, SORT_ORDERS } from '@/utils/constants'

export const useBlogProjects = ({ searchQuery, sortOrder = SORT_ORDERS.DESC, progressStatus, featured, limit = 9 }) => {
  return useInfiniteQuery({
    queryKey: ['public-projects', searchQuery, sortOrder, progressStatus, featured],
    queryFn: async ({ pageParam = 1 }) => {
      return await getPublishedProjects({
        page: pageParam,
        limit,
        search: searchQuery?.trim(),
        sortBy: SORT_FIELDS.CREATED_AT,
        orderBy: sortOrder,
        progressStatus,
        featured: featured || undefined
      })
    },
    getNextPageParam: (lastPage) => {
      if (lastPage?.meta?.nextPage) {
        return lastPage.meta.currentPage + 1
      }

      return undefined
    },
    staleTime: 60 * 1000,
    gcTime: 60 * 1000
  })
}

export const usePublishedProject = (id) => {
  return useQuery({
    queryKey: ['public-project', id],
    queryFn: () => getPublishedProject(id),
    enabled: Boolean(id),
    retry: false,
    staleTime: 60 * 1000
  })
}
