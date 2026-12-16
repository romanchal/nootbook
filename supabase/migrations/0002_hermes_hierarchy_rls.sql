-- ============================================================
-- Nootbook — Hermes Academic Hierarchy & Multi-Tenant RLS
-- ============================================================

-- 1. Enum updates
ALTER TYPE "ResourceType" ADD VALUE IF NOT EXISTS 'PAPER';
ALTER TYPE "ResourceType" ADD VALUE IF NOT EXISTS 'PYQ';

DO $$ BEGIN
  CREATE TYPE "StageType" AS ENUM ('TERM', 'SEMESTER_EXAM');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 2. Colleges: total_years (4..8)
ALTER TABLE "colleges" ADD COLUMN IF NOT EXISTS "total_years" INTEGER NOT NULL DEFAULT 4;
ALTER TABLE "colleges" DROP CONSTRAINT IF EXISTS "colleges_total_years_check";
ALTER TABLE "colleges" ADD CONSTRAINT "colleges_total_years_check" CHECK ("total_years" BETWEEN 4 AND 8);

-- 3. Years (1..N, soft-deletable via archived_at)
CREATE TABLE IF NOT EXISTS "years" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "college_id" TEXT NOT NULL REFERENCES "colleges"("id") ON DELETE CASCADE,
  "department_id" TEXT NOT NULL REFERENCES "departments"("id") ON DELETE CASCADE,
  "number" INTEGER NOT NULL,
  "archived_at" TIMESTAMPTZ,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "years_department_number_key" UNIQUE ("department_id", "number"),
  CONSTRAINT "years_number_check" CHECK ("number" BETWEEN 1 AND 8)
);
CREATE INDEX IF NOT EXISTS "years_college_dept_idx" ON "years" ("college_id", "department_id");

-- 4. Semesters (1 or 2 per year)
CREATE TABLE IF NOT EXISTS "semesters" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "college_id" TEXT NOT NULL REFERENCES "colleges"("id") ON DELETE CASCADE,
  "year_id" TEXT NOT NULL REFERENCES "years"("id") ON DELETE CASCADE,
  "number" INTEGER NOT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "semesters_year_number_key" UNIQUE ("year_id", "number"),
  CONSTRAINT "semesters_number_check" CHECK ("number" IN (1, 2))
);
CREATE INDEX IF NOT EXISTS "semesters_college_year_idx" ON "semesters" ("college_id", "year_id");

-- 5. Stages (3 per semester: Term 1, Term 2, Semester Exam)
CREATE TABLE IF NOT EXISTS "stages" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "college_id" TEXT NOT NULL REFERENCES "colleges"("id") ON DELETE CASCADE,
  "semester_id" TEXT NOT NULL REFERENCES "semesters"("id") ON DELETE CASCADE,
  "sequence" INTEGER NOT NULL,
  "type" "StageType" NOT NULL,
  "label" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "stages_semester_sequence_key" UNIQUE ("semester_id", "sequence"),
  CONSTRAINT "stages_sequence_check" CHECK ("sequence" IN (1, 2, 3))
);
CREATE INDEX IF NOT EXISTS "stages_college_sem_idx" ON "stages" ("college_id", "semester_id");

-- 6. Subject Offerings (links stage -> subject)
CREATE TABLE IF NOT EXISTS "subject_offerings" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "college_id" TEXT NOT NULL REFERENCES "colleges"("id") ON DELETE CASCADE,
  "stage_id" TEXT NOT NULL REFERENCES "stages"("id") ON DELETE CASCADE,
  "subject_id" TEXT NOT NULL REFERENCES "subjects"("id") ON DELETE CASCADE,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT "subject_offerings_stage_subject_key" UNIQUE ("stage_id", "subject_id")
);
CREATE INDEX IF NOT EXISTS "subject_offerings_college_stage_idx" ON "subject_offerings" ("college_id", "stage_id");

-- 7. Resources extensions + DB-level PYQ guard
ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "stage_id" TEXT REFERENCES "stages"("id") ON DELETE SET NULL;
ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "offering_id" TEXT REFERENCES "subject_offerings"("id") ON DELETE SET NULL;
ALTER TABLE "resources" ADD COLUMN IF NOT EXISTS "file_url" TEXT;

CREATE OR REPLACE FUNCTION public.enforce_pyq_stage_type()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  target_stage_id text;
  target_stage_type text;
BEGIN
  IF NEW."type"::text = 'PYQ' THEN
    target_stage_id := NEW."stage_id";
    IF target_stage_id IS NULL AND NEW."offering_id" IS NOT NULL THEN
      SELECT "stage_id" INTO target_stage_id
      FROM public."subject_offerings"
      WHERE "id" = NEW."offering_id";
    END IF;

    IF target_stage_id IS NULL THEN
      RAISE EXCEPTION 'PYQ resources must be linked to a SEMESTER_EXAM stage';
    END IF;

    SELECT "type"::text INTO target_stage_type
    FROM public."stages"
    WHERE "id" = target_stage_id;

    IF target_stage_type IS DISTINCT FROM 'SEMESTER_EXAM' THEN
      RAISE EXCEPTION 'PYQ resources are only allowed on SEMESTER_EXAM stages (got %)', COALESCE(target_stage_type, 'NULL');
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS "trg_enforce_pyq_stage_type" ON "resources";
CREATE TRIGGER "trg_enforce_pyq_stage_type"
  BEFORE INSERT OR UPDATE ON "resources"
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_pyq_stage_type();

-- 8. User Colleges membership table
CREATE TABLE IF NOT EXISTS "user_colleges" (
  "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "college_id" TEXT NOT NULL REFERENCES "colleges"("id") ON DELETE CASCADE,
  "role" TEXT NOT NULL DEFAULT 'student',
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY ("user_id", "college_id")
);
CREATE INDEX IF NOT EXISTS "user_colleges_college_idx" ON "user_colleges" ("college_id");

-- Backfill user_colleges from existing users
INSERT INTO "user_colleges" ("user_id", "college_id", "role")
SELECT "id", "collegeId", 'student'
FROM "users"
WHERE "collegeId" IS NOT NULL
ON CONFLICT ("user_id", "college_id") DO NOTHING;

-- 9. College-scoped Campus Chat, Courses, and Updates tables
CREATE TABLE IF NOT EXISTS "campus_messages" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "college_id" TEXT NOT NULL REFERENCES "colleges"("id") ON DELETE CASCADE,
  "user_id" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "author_name" TEXT NOT NULL,
  "channel" TEXT NOT NULL DEFAULT 'general',
  "body" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS "campus_messages_college_created_idx" ON "campus_messages" ("college_id", "created_at");

CREATE TABLE IF NOT EXISTS "campus_courses" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "college_id" TEXT NOT NULL REFERENCES "colleges"("id") ON DELETE CASCADE,
  "title" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "instructor" TEXT NOT NULL,
  "semester" INTEGER NOT NULL,
  "department_code" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS "campus_courses_college_dept_idx" ON "campus_courses" ("college_id", "department_code");

CREATE TABLE IF NOT EXISTS "campus_updates" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "college_id" TEXT NOT NULL REFERENCES "colleges"("id") ON DELETE CASCADE,
  "title" TEXT NOT NULL,
  "category" TEXT NOT NULL DEFAULT 'NOTICE',
  "body" TEXT NOT NULL,
  "author_name" TEXT NOT NULL,
  "published_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS "campus_updates_college_pub_idx" ON "campus_updates" ("college_id", "published_at");

-- 10. Multi-tenant RLS Helpers & Policies
CREATE OR REPLACE FUNCTION public.nootbook_is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public."roles"
    WHERE "userId" = auth.uid()::text
      AND "name" = 'SUPER_ADMIN'
  );
$$;

CREATE OR REPLACE FUNCTION public.nootbook_has_college_access(target_college_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    public.nootbook_is_super_admin()
    OR target_college_id IN (
      SELECT "college_id" FROM public."user_colleges"
      WHERE "user_id" = auth.uid()::text
    )
    OR target_college_id = public.nootbook_current_user_college_id();
$$;

-- Colleges: active catalog is readable for college picker; writes restricted to SUPER_ADMIN
DROP POLICY IF EXISTS "colleges_own_college" ON "colleges";
DROP POLICY IF EXISTS "colleges_public_active_read" ON "colleges";
CREATE POLICY "colleges_public_active_read" ON "colleges"
  FOR SELECT USING ("active" = true OR public.nootbook_is_super_admin());

-- Departments / Subjects / Resources: update SELECT policy to use user_colleges + membership helper
DROP POLICY IF EXISTS "departments_college_isolation" ON "departments";
CREATE POLICY "departments_college_isolation" ON "departments"
  FOR SELECT TO authenticated
  USING (public.nootbook_has_college_access("collegeId"));

DROP POLICY IF EXISTS "subjects_college_isolation" ON "subjects";
CREATE POLICY "subjects_college_isolation" ON "subjects"
  FOR SELECT TO authenticated
  USING (public.nootbook_has_college_access("collegeId"));

DROP POLICY IF EXISTS "resources_college_isolation" ON "resources";
CREATE POLICY "resources_college_isolation" ON "resources"
  FOR SELECT TO authenticated
  USING (public.nootbook_has_college_access("collegeId"));

-- Years
ALTER TABLE "years" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "years_college_isolation" ON "years";
CREATE POLICY "years_college_isolation" ON "years"
  FOR SELECT TO authenticated
  USING (public.nootbook_has_college_access("college_id"));

-- Semesters
ALTER TABLE "semesters" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "semesters_college_isolation" ON "semesters";
CREATE POLICY "semesters_college_isolation" ON "semesters"
  FOR SELECT TO authenticated
  USING (public.nootbook_has_college_access("college_id"));

-- Stages
ALTER TABLE "stages" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "stages_college_isolation" ON "stages";
CREATE POLICY "stages_college_isolation" ON "stages"
  FOR SELECT TO authenticated
  USING (public.nootbook_has_college_access("college_id"));

-- Subject Offerings
ALTER TABLE "subject_offerings" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "subject_offerings_college_isolation" ON "subject_offerings";
CREATE POLICY "subject_offerings_college_isolation" ON "subject_offerings"
  FOR SELECT TO authenticated
  USING (public.nootbook_has_college_access("college_id"));

-- User Colleges
ALTER TABLE "user_colleges" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "user_colleges_own_read" ON "user_colleges";
CREATE POLICY "user_colleges_own_read" ON "user_colleges"
  FOR SELECT TO authenticated
  USING ("user_id" = auth.uid()::text OR public.nootbook_is_super_admin());

-- Campus Messages
ALTER TABLE "campus_messages" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "campus_messages_college_read" ON "campus_messages";
CREATE POLICY "campus_messages_college_read" ON "campus_messages"
  FOR SELECT TO authenticated
  USING (public.nootbook_has_college_access("college_id"));
DROP POLICY IF EXISTS "campus_messages_college_insert" ON "campus_messages";
CREATE POLICY "campus_messages_college_insert" ON "campus_messages"
  FOR INSERT TO authenticated
  WITH CHECK (
    public.nootbook_has_college_access("college_id")
    AND "user_id" = auth.uid()::text
  );

-- Campus Courses
ALTER TABLE "campus_courses" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "campus_courses_college_read" ON "campus_courses";
CREATE POLICY "campus_courses_college_read" ON "campus_courses"
  FOR SELECT TO authenticated
  USING (public.nootbook_has_college_access("college_id"));

-- Campus Updates
ALTER TABLE "campus_updates" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "campus_updates_college_read" ON "campus_updates";
CREATE POLICY "campus_updates_college_read" ON "campus_updates"
  FOR SELECT TO authenticated
  USING (public.nootbook_has_college_access("college_id"));
