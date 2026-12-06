import { query } from 'express-validator'
import { PROJECT_PRIORITY, PROJECT_PROGRESS_STATUS } from '@constants/project.status'
import { QUERY_FILTER_REQUEST } from '@requests/query.filter.request'

export const QUERY_FILTER_PROJECT_REQUEST = [
  ...QUERY_FILTER_REQUEST,
  query('featured').optional().isBoolean().toBoolean(),
  query('progressStatus').optional().isIn(Object.values(PROJECT_PROGRESS_STATUS)),
  query('priority').optional().isIn(Object.values(PROJECT_PRIORITY))
]
