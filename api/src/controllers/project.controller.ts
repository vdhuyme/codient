import { NextFunction, Request, Response } from 'express'
import { inject } from 'inversify'
import {
  controller,
  httpDelete,
  httpGet,
  httpPost,
  httpPut,
  next,
  request,
  response
} from 'inversify-express-utils'
import { CREATED, OK } from '@constants/http.status.code'
import { jsonResponse } from '@utils/json.response'
import { auth } from '@decorators/authenticate'
import { permissions } from '@decorators/authorize'
import { validate } from '@decorators/validator'
import { matchedData } from 'express-validator'
import { TYPES } from '@constants/types'
import { IProjectService } from '@services/contracts/project.service.interface'
import { QUERY_FILTER_PROJECT_REQUEST } from '@requests/query.filter.project.request'
import { CREATE_PROJECT_REQUEST } from '@requests/create.project.request'
import { UPDATE_PROJECT_REQUEST } from '@requests/update.project.request'
import { ID_REQUEST } from '@requests/id.request'

@controller('/projects')
export default class ProjectController {
  constructor(@inject(TYPES.ProjectService) private projectService: IProjectService) {}

  @httpGet('/published-projects')
  @validate(QUERY_FILTER_PROJECT_REQUEST)
  async getPublishedProjects(
    @request() req: Request,
    @response() res: Response,
    @next() next: NextFunction
  ) {
    const data = matchedData(req)

    try {
      const result = await this.projectService.getPublishedProjects(data)
      return jsonResponse(res, result)
    } catch (error) {
      next(error)
    }
  }

  @httpGet('/published-projects/:id')
  @validate([...QUERY_FILTER_PROJECT_REQUEST, ...ID_REQUEST])
  async getPublishedProject(
    @request() req: Request,
    @response() res: Response,
    @next() next: NextFunction
  ) {
    const { id } = matchedData(req)

    try {
      const project = await this.projectService.getPublishedProject(id)
      return jsonResponse(res, project)
    } catch (error) {
      next(error)
    }
  }

  @httpGet('/')
  @auth()
  @permissions('project.read')
  @validate(QUERY_FILTER_PROJECT_REQUEST)
  async index(@request() req: Request, @response() res: Response, @next() next: NextFunction) {
    const data = matchedData(req)

    try {
      const result = await this.projectService.paginate(data)
      return jsonResponse(res, result)
    } catch (error) {
      next(error)
    }
  }

  @httpGet('/:id')
  @auth()
  @permissions('project.read')
  @validate(ID_REQUEST)
  async show(@request() req: Request, @response() res: Response, @next() next: NextFunction) {
    const { id } = matchedData(req)

    try {
      const project = await this.projectService.getProject(id)
      return jsonResponse(res, project)
    } catch (error) {
      next(error)
    }
  }

  @httpPost('/')
  @auth()
  @permissions('project.create')
  @validate(CREATE_PROJECT_REQUEST)
  async store(@request() req: Request, @response() res: Response, @next() next: NextFunction) {
    const data = matchedData(req)
    const { userId } = req.auth

    try {
      await this.projectService.store(userId, data)
      return jsonResponse(res, null, CREATED, 'success')
    } catch (error) {
      next(error)
    }
  }

  @httpPut('/:id')
  @auth()
  @permissions('project.update')
  @validate([...UPDATE_PROJECT_REQUEST, ...ID_REQUEST])
  async update(@request() req: Request, @response() res: Response, @next() next: NextFunction) {
    const { id, ...rest } = matchedData(req)

    try {
      await this.projectService.updateProject(id, rest)
      return jsonResponse(res, null, OK, 'success')
    } catch (error) {
      next(error)
    }
  }

  @httpDelete('/:id')
  @auth()
  @permissions('project.delete')
  @validate(ID_REQUEST)
  async destroy(@request() req: Request, @response() res: Response, @next() next: NextFunction) {
    const { id } = matchedData(req)

    try {
      await this.projectService.deleteById(id)
      return jsonResponse(res, null, OK, 'success')
    } catch (error) {
      next(error)
    }
  }
}
