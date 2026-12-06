import { MigrationInterface, QueryRunner } from 'typeorm'

export class Migration1796521600000 implements MigrationInterface {
  name = 'Migration1796521600000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "projects" ("id" SERIAL NOT NULL, "name" character varying(255) NOT NULL, "slug" character varying(1000) NOT NULL, "summary" character varying(1000), "description" text, "thumbnail" character varying, "gallery" jsonb NOT NULL DEFAULT '[]', "tech_stack" jsonb NOT NULL DEFAULT '[]', "repository_url" character varying, "demo_url" character varying, "status" character varying(50) NOT NULL DEFAULT 'published', "progress_status" character varying(50) NOT NULL DEFAULT 'planning', "priority" character varying(50) NOT NULL DEFAULT 'medium', "progress" integer NOT NULL DEFAULT '0', "featured" boolean NOT NULL DEFAULT false, "client" character varying(255), "role" character varying(255), "team_size" integer, "estimated_hours" integer, "actual_hours" integer, "start_date" date, "end_date" date, "sort_order" integer NOT NULL DEFAULT '0', "views" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "author_id" integer, CONSTRAINT "UQ_projects_slug" UNIQUE ("slug"), CONSTRAINT "PK_projects_id" PRIMARY KEY ("id"))`
    )
    await queryRunner.query(`CREATE INDEX "IDX_projects_author_id" ON "projects" ("author_id") `)
    await queryRunner.query(`CREATE INDEX "IDX_projects_status" ON "projects" ("status") `)
    await queryRunner.query(`CREATE INDEX "IDX_projects_featured" ON "projects" ("featured") `)
    await queryRunner.query(
      `ALTER TABLE "projects" ADD CONSTRAINT "FK_projects_author_id" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE`
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "projects" DROP CONSTRAINT "FK_projects_author_id"`)
    await queryRunner.query(`DROP INDEX "public"."IDX_projects_featured"`)
    await queryRunner.query(`DROP INDEX "public"."IDX_projects_status"`)
    await queryRunner.query(`DROP INDEX "public"."IDX_projects_author_id"`)
    await queryRunner.query(`DROP TABLE "projects"`)
  }
}
