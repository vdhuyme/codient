import { MigrationInterface, QueryRunner } from 'typeorm'

export class BackfillCategoryClosure1796521600001 implements MigrationInterface {
  name = 'BackfillCategoryClosure1796521600001'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      WITH RECURSIVE category_paths ("ancestor_id", "descendant_id") AS (
        SELECT "id", "id"
        FROM "categories"
        UNION
        SELECT category_paths."ancestor_id", child."id"
        FROM category_paths
        INNER JOIN "categories" child
          ON child."parentId" = category_paths."descendant_id"
      )
      INSERT INTO "categories_closure" ("ancestor_id", "descendant_id")
      SELECT "ancestor_id", "descendant_id"
      FROM category_paths
      ON CONFLICT ("ancestor_id", "descendant_id") DO NOTHING
    `)
  }

  public async down(): Promise<void> {
    // Backfilled closure rows cannot be distinguished from rows that already existed.
  }
}
