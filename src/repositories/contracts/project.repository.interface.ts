import { Project } from '@entities/project'
import { IBaseRepository } from '@repositories/contracts/base.repository.interface'

export type IProjectRepository = IBaseRepository<Project>
