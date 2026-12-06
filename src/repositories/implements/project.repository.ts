import { TYPES } from '@constants/types'
import { Project } from '@entities/project'
import { IProjectRepository } from '@repositories/contracts/project.repository.interface'
import BaseRepository from '@repositories/implements/base.repository'
import { inject, injectable } from 'inversify'
import { DataSource } from 'typeorm'

@injectable()
export default class ProjectRepository
  extends BaseRepository<Project>
  implements IProjectRepository
{
  constructor(@inject(TYPES.DataSource) dataSource: DataSource) {
    super(Project, dataSource)
  }
}
