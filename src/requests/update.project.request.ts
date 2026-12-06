import { body } from 'express-validator'
import {
  PROJECT_PRIORITY,
  PROJECT_PROGRESS_STATUS,
  PROJECT_STATUS
} from '@constants/project.status'

export const UPDATE_PROJECT_REQUEST = [
  body('name').optional().isString().trim().isLength({ min: 2, max: 255 }),
  body('summary').optional({ nullable: true }).isString().isLength({ max: 1000 }),
  body('description').optional({ nullable: true }).isString(),
  body('thumbnail').optional({ nullable: true }).isString(),
  body('gallery').optional().isArray(),
  body('gallery.*').optional().isString(),
  body('techStack').optional().isArray(),
  body('techStack.*').optional().isString(),
  body('repositoryUrl').optional({ nullable: true }).isURL(),
  body('demoUrl').optional({ nullable: true }).isURL(),
  body('status').optional().isIn(Object.values(PROJECT_STATUS)),
  body('progressStatus').optional().isIn(Object.values(PROJECT_PROGRESS_STATUS)),
  body('priority').optional().isIn(Object.values(PROJECT_PRIORITY)),
  body('progress').optional().isInt({ min: 0, max: 100 }).toInt(),
  body('featured').optional().isBoolean().toBoolean(),
  body('client').optional({ nullable: true }).isString().isLength({ max: 255 }),
  body('role').optional({ nullable: true }).isString().isLength({ max: 255 }),
  body('teamSize').optional({ nullable: true }).isInt({ min: 1 }).toInt(),
  body('estimatedHours').optional({ nullable: true }).isInt({ min: 0 }).toInt(),
  body('actualHours').optional({ nullable: true }).isInt({ min: 0 }).toInt(),
  body('startDate').optional({ nullable: true }).isISO8601().toDate(),
  body('endDate').optional({ nullable: true }).isISO8601().toDate(),
  body('sortOrder').optional().isInt({ min: 0 }).toInt()
]
