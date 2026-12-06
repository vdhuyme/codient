import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createProject, deleteProject, getProject, getProjects, updateProject } from '@/api/project'
import toast from 'react-hot-toast'

export const PROJECT_QUERY_KEYS = {
  projects: (params) => ['projects', params],
  project: (id) => ['project', id],
  publicProjects: ['public-projects']
}

export const DEFAULT_PAGE_SIZE = 10
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]

export const useProjects = (params) => {
  return useQuery({
    queryKey: PROJECT_QUERY_KEYS.projects(params),
    queryFn: () => getProjects(params),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000
  })
}

export const useProject = (id) => {
  return useQuery({
    queryKey: PROJECT_QUERY_KEYS.project(id),
    queryFn: () => getProject(id),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000
  })
}

export const useProjectMutations = () => {
  const queryClient = useQueryClient()

  const invalidateProjects = () => {
    queryClient.invalidateQueries({ queryKey: ['projects'], exact: false })
    queryClient.invalidateQueries({ queryKey: PROJECT_QUERY_KEYS.publicProjects, exact: false })
  }

  const createProjectMutation = useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      invalidateProjects()
      toast.success('Project created successfully')
    },
    onError: (error) => {
      console.error('Failed to create project:', error)
      toast.error(error?.data?.message || 'Failed to create project')
    }
  })

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, data }) => updateProject(id, data),
    onSuccess: () => {
      invalidateProjects()
      toast.success('Project updated successfully')
    },
    onError: (error) => {
      console.error('Failed to update project:', error)
      toast.error(error?.data?.message || 'Failed to update project')
    }
  })

  const deleteProjectMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      invalidateProjects()
      toast.success('Project deleted successfully')
    },
    onError: (error) => {
      console.error('Failed to delete project:', error)
      toast.error(error?.data?.message || 'Failed to delete project')
    }
  })

  return {
    createProject: createProjectMutation,
    updateProject: updateProjectMutation,
    deleteProject: deleteProjectMutation
  }
}
