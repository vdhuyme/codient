import logger from '@config/logging'
import { SERVICE_UNAVAILABLE } from '@constants/http.status.code'
import { TYPES } from '@constants/types'
import { jsonResponse } from '@utils/json.response'
import { Response } from 'express'
import { inject } from 'inversify'
import { controller, httpGet, response } from 'inversify-express-utils'
import { DataSource } from 'typeorm'

@controller('/health')
export default class HealthController {
  constructor(@inject(TYPES.DataSource) private dataSource: DataSource) {}

  @httpGet('/')
  async check(@response() res: Response) {
    const payload = {
      uptime: process.uptime(),
      timestamp: Date.now()
    }

    try {
      await this.dataSource.query('SELECT 1')
      return jsonResponse(res, { status: 'ok', database: 'up', ...payload })
    } catch (error) {
      logger.error('Health check failed', { error })
      return jsonResponse(
        res,
        { status: 'error', database: 'down', ...payload },
        SERVICE_UNAVAILABLE
      )
    }
  }
}
