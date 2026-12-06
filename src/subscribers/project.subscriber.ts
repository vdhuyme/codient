import { EventSubscriber, EntitySubscriberInterface, InsertEvent, UpdateEvent } from 'typeorm'
import { nanoid } from 'nanoid'
import { Project } from '@entities/project'
import { generate } from '@utils/slugify'

@EventSubscriber()
export class ProjectSubscriber implements EntitySubscriberInterface<Project> {
  listenTo() {
    return Project
  }

  beforeInsert(event: InsertEvent<Project>) {
    if (event.entity.name) {
      const slugBase = generate(event.entity.name)
      const randomId = nanoid(10)
      event.entity.slug = `${slugBase}-${randomId}`
    }
  }

  beforeUpdate(event: UpdateEvent<Project>) {
    const entity = event.entity
    const nextName = entity?.name
    const previousName = event.databaseEntity?.name

    if (entity && typeof nextName === 'string' && nextName !== previousName) {
      const slugBase = generate(nextName)
      const randomId = nanoid(10)
      entity.slug = `${slugBase}-${randomId}`
    }
  }
}
