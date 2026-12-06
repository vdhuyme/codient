import { Project } from '@entities/project'
import { IPaginationResult, IQueryOptions } from '@repositories/contracts/base.repository.interface'
import { IBaseService } from '@services/contracts/base.service.interface'
import { DeepPartial } from 'typeorm'

export interface IProjectQueryOptions extends IQueryOptions<Project> {
  featured?: boolean
  progressStatus?: string
  priority?: string
}

export interface IProjectService extends IBaseService<Project> {
  paginate(options: IProjectQueryOptions): Promise<IPaginationResult<Project>>
  getPublishedProjects(options: IProjectQueryOptions): Promise<IPaginationResult<Project>>
  getPublishedProject(id: string | number): Promise<Project>
  getProject(id: string | number): Promise<Project>
  store(userId: string | number, data: DeepPartial<Project>): Promise<Project>
  updateProject(id: string | number, data: DeepPartial<Project>): Promise<Project>
}
