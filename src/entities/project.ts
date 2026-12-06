import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn
} from 'typeorm'
import {
  PROJECT_PRIORITY,
  PROJECT_PROGRESS_STATUS,
  PROJECT_STATUS
} from '@constants/project.status'
import { User } from '@entities/user'

@Entity({ name: 'projects' })
export class Project {
  @PrimaryGeneratedColumn()
  id: number

  @Column({ name: 'name', type: 'varchar', length: 255 })
  name: string

  @Column({ name: 'slug', type: 'varchar', length: 1000, unique: true })
  slug: string

  @Column({ name: 'summary', type: 'varchar', length: 1000, nullable: true })
  summary?: string | null

  @Column({ name: 'description', type: 'text', nullable: true })
  description?: string | null

  @Column({ name: 'thumbnail', type: 'varchar', nullable: true })
  thumbnail?: string | null

  @Column({ name: 'gallery', type: 'jsonb', default: [] })
  gallery: string[]

  @Column({ name: 'tech_stack', type: 'jsonb', default: [] })
  techStack: string[]

  @Column({ name: 'repository_url', type: 'varchar', nullable: true })
  repositoryUrl?: string | null

  @Column({ name: 'demo_url', type: 'varchar', nullable: true })
  demoUrl?: string | null

  @Column({ name: 'status', type: 'varchar', length: 50, default: PROJECT_STATUS.PUBLISHED })
  status: string

  @Column({
    name: 'progress_status',
    type: 'varchar',
    length: 50,
    default: PROJECT_PROGRESS_STATUS.PLANNING
  })
  progressStatus: string

  @Column({
    name: 'priority',
    type: 'varchar',
    length: 50,
    default: PROJECT_PRIORITY.MEDIUM
  })
  priority: string

  @Column({ name: 'progress', type: 'int', default: 0 })
  progress: number

  @Column({ name: 'featured', type: 'boolean', default: false })
  featured: boolean

  @Column({ name: 'client', type: 'varchar', length: 255, nullable: true })
  client?: string | null

  @Column({ name: 'role', type: 'varchar', length: 255, nullable: true })
  role?: string | null

  @Column({ name: 'team_size', type: 'int', nullable: true })
  teamSize?: number | null

  @Column({ name: 'estimated_hours', type: 'int', nullable: true })
  estimatedHours?: number | null

  @Column({ name: 'actual_hours', type: 'int', nullable: true })
  actualHours?: number | null

  @Column({ name: 'start_date', type: 'date', nullable: true })
  startDate?: string | null

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate?: string | null

  @Column({ name: 'sort_order', type: 'int', default: 0 })
  sortOrder: number

  @Column({ name: 'views', type: 'int', default: 0 })
  views: number

  @ManyToOne(() => User, user => user.projects, {
    nullable: true,
    onDelete: 'SET NULL',
    onUpdate: 'CASCADE'
  })
  @JoinColumn({ name: 'author_id' })
  author?: User | null

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date
}
