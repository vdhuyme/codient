import api from '@/utils/axios'

export const getProjects = async ({
  page,
  limit,
  search,
  sortBy = 'createdAt',
  orderBy = 'DESC',
  featured,
  progressStatus,
  priority
}) => {
  const response = await api.get('/projects', {
    params: { page, limit, search, sortBy, orderBy, featured, progressStatus, priority }
  })
  return response.data
}

export const getProject = async (id) => {
  const response = await api.get(`/projects/${id}`)
  return response.data
}

export const createProject = async (data) => {
  return await api.post('/projects', data)
}

export const updateProject = async (id, data) => {
  return await api.put(`/projects/${id}`, data)
}

export const deleteProject = async (id) => {
  return await api.delete(`/projects/${id}`)
}
