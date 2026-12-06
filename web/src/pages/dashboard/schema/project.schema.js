import { z } from 'zod'

const optionalNumber = (min = 0, message = 'Value must be a positive number') =>
  z.preprocess(
    (value) => (value === '' || value === null || value === undefined ? undefined : Number(value)),
    z.number({ invalid_type_error: message }).int(message).min(min, message).optional()
  )

const optionalUrl = z
  .string()
  .optional()
  .refine((value) => !value || /^https?:\/\/.+/i.test(value), 'Please enter a valid URL starting with http:// or https://')

export const PROJECT_SCHEMA = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(255, 'Name must not exceed 255 characters'),
    summary: z.string().max(1000, 'Summary must not exceed 1000 characters').optional(),
    description: z.string().optional(),
    thumbnail: z.any().optional().nullable(),
    gallery: z.array(z.string()).optional(),
    techStack: z.string().optional(),
    repositoryUrl: optionalUrl,
    demoUrl: optionalUrl,
    status: z.enum(['drafted', 'published', 'archived'], { required_error: 'Status is required' }),
    progressStatus: z.enum(['planning', 'in_progress', 'on_hold', 'completed'], { required_error: 'Progress status is required' }),
    priority: z.enum(['low', 'medium', 'high', 'urgent'], { required_error: 'Priority is required' }),
    progress: z.preprocess(
      (value) => (value === '' || value === null || value === undefined ? 0 : Number(value)),
      z
        .number({ invalid_type_error: 'Progress must be a number' })
        .int()
        .min(0, 'Progress cannot be less than 0')
        .max(100, 'Progress cannot exceed 100')
    ),
    featured: z.boolean(),
    client: z.string().max(255, 'Client must not exceed 255 characters').optional(),
    role: z.string().max(255, 'Role must not exceed 255 characters').optional(),
    teamSize: optionalNumber(1, 'Team size must be at least 1'),
    estimatedHours: optionalNumber(0, 'Estimated hours must be 0 or greater'),
    actualHours: optionalNumber(0, 'Actual hours must be 0 or greater'),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    sortOrder: z.preprocess(
      (value) => (value === '' || value === null || value === undefined ? 0 : Number(value)),
      z.number({ invalid_type_error: 'Sort order must be a number' }).int().min(0, 'Sort order cannot be less than 0')
    )
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.endDate) return true
      return data.endDate >= data.startDate
    },
    {
      message: 'End date must be after or equal to start date',
      path: ['endDate']
    }
  )
