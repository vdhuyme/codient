import { PROJECT_STATUS } from '@constants/project.status'
import { TYPES } from '@constants/types'
import { Project } from '@entities/project'
import BadRequestException from '@exceptions/bad.request.exception'
import { IPaginationResult } from '@repositories/contracts/base.repository.interface'
import { IProjectRepository } from '@repositories/contracts/project.repository.interface'
import { IUserRepository } from '@repositories/contracts/user.repository.interface'
import {
  IProjectQueryOptions,
  IProjectService
} from '@services/contracts/project.service.interface'
import BaseService from '@services/implements/base.service'
import { inject, injectable } from 'inversify'
import { Brackets, DeepPartial, SelectQueryBuilder } from 'typeorm'

@injectable()
export default class ProjectService extends BaseService<Project> implements IProjectService {
  private readonly projectRepository: IProjectRepository
  private readonly userRepository: IUserRepository

  constructor(
    @inject(TYPES.ProjectRepository) projectRepository: IProjectRepository,
    @inject(TYPES.UserRepository) userRepository: IUserRepository
  ) {
    super(projectRepository)
    this.projectRepository = projectRepository
    this.userRepository = userRepository
  }

  async paginate(options: IProjectQueryOptions): Promise<IPaginationResult<Project>> {
    const {
      page = 1,
      limit = 10,
      search,
      featured,
      progressStatus,
      priority,
      sortBy = 'createdAt',
      orderBy = 'DESC'
    } = options

    const queryBuilder = this.buildBaseQuery()

    if (search) {
      this.applySearch(queryBuilder, search)
    }

    if (featured) {
      queryBuilder.andWhere('project.featured = :featured', { featured })
    }

    if (progressStatus) {
      queryBuilder.andWhere('project.progressStatus = :progressStatus', { progressStatus })
    }

    if (priority) {
      queryBuilder.andWhere('project.priority = :priority', { priority })
    }

    return await this.getPaginatedResult(queryBuilder, page, limit, sortBy, orderBy)
  }

  async getPublishedProjects(options: IProjectQueryOptions): Promise<IPaginationResult<Project>> {
    const {
      page = 1,
      limit = 10,
      search,
      featured,
      progressStatus,
      priority,
      sortBy = 'createdAt',
      orderBy = 'DESC'
    } = options

    const queryBuilder = this.buildBaseQuery().where('project.status = :status', {
      status: PROJECT_STATUS.PUBLISHED
    })

    if (search) {
      this.applySearch(queryBuilder, search)
    }

    if (typeof featured === 'boolean') {
      queryBuilder.andWhere('project.featured = :featured', { featured })
    }

    if (progressStatus) {
      queryBuilder.andWhere('project.progressStatus = :progressStatus', { progressStatus })
    }

    if (priority) {
      queryBuilder.andWhere('project.priority = :priority', { priority })
    }

    return await this.getPaginatedResult(queryBuilder, page, limit, sortBy, orderBy)
  }

  async getPublishedProject(id: string | number): Promise<Project> {
    const project = await this.buildBaseQuery()
      .where('project.id = :id', { id })
      .andWhere('project.status = :status', { status: PROJECT_STATUS.PUBLISHED })
      .getOne()

    if (!project) {
      throw new BadRequestException(`Not found project ${id}`)
    }

    return project
  }

  async getProject(id: string | number): Promise<Project> {
    const project = await this.buildBaseQuery().where('project.id = :id', { id }).getOne()

    if (!project) {
      throw new BadRequestException(`Not found project ${id}`)
    }

    return project
  }

  async store(userId: string | number, data: DeepPartial<Project>): Promise<Project> {
    const author = await this.userRepository.findById(userId)
    if (!author) {
      throw new BadRequestException(`Not found user ${userId}`)
    }

    const project = this.create({ ...data, author })
    return await this.save(project)
  }

  async updateProject(id: string | number, data: DeepPartial<Project>): Promise<Project> {
    const project = await this.findById(id)
    if (!project) {
      throw new BadRequestException(`Not found project ${id}`)
    }

    Object.assign(project, data)
    return await this.save(project)
  }

  private buildBaseQuery(): SelectQueryBuilder<Project> {
    return this.projectRepository
      .createQueryBuilder('project')
      .leftJoin('project.author', 'author')
      .addSelect(['author.id', 'author.name', 'author.email', 'author.avatar'])
  }

  private applySearch(queryBuilder: SelectQueryBuilder<Project>, search: string): void {
    queryBuilder.andWhere(
      new Brackets(qb => {
        qb.where('project.name ILIKE :search', { search: `%${search}%` })
          .orWhere('project.summary ILIKE :search', { search: `%${search}%` })
          .orWhere('project.description ILIKE :search', { search: `%${search}%` })
      })
    )
  }

  private async getPaginatedResult(
    queryBuilder: SelectQueryBuilder<Project>,
    page: number,
    limit: number,
    sortBy: keyof Project,
    orderBy: 'ASC' | 'DESC'
  ): Promise<IPaginationResult<Project>> {
    const allowedSortFields: (keyof Project)[] = [
      'id',
      'name',
      'status',
      'progressStatus',
      'priority',
      'progress',
      'featured',
      'startDate',
      'endDate',
      'sortOrder',
      'createdAt',
      'updatedAt'
    ]
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt'

    const skip = (page - 1) * limit
    const [items, totalItems] = await queryBuilder
      .orderBy(`project.${String(sortField)}`, orderBy)
      .skip(skip)
      .take(limit)
      .getManyAndCount()

    const totalPages = Math.ceil(totalItems / limit)

    return {
      items,
      meta: {
        totalItems,
        itemCount: items.length,
        itemsPerPage: limit,
        totalPages,
        currentPage: page,
        from: totalItems === 0 ? 0 : skip + 1,
        to: Math.min(skip + items.length, totalItems),
        nextPage: page < totalPages,
        previousPage: page > 1
      }
    }
  }
}
