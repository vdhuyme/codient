import api from '@/utils/axios'

export const getPublishedProjects = async ({
  page,
  limit,
  search,
  sortBy = 'createdAt',
  orderBy = 'DESC',
  featured,
  progressStatus,
  priority
}) => {
  const response = await api.get('/projects/published-projects', {
    params: { page, limit, search, sortBy, orderBy, featured, progressStatus, priority }
  })
  return response.data
}

export const getPublishedProject = async (id) => {
  const response = await api.get(`/projects/published-projects/${id}`)
  return response.data
}
