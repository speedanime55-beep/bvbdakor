import { prisma } from "@/lib/db";

export function normalizeDepartmentTarget(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toUpperCase() === "ALL") return null;
  return trimmed;
}

const noticeInclude = {
  department: {
    select: { id: true, name: true },
  },
  course: {
    select: { id: true, courseId: true, courseName: true },
  },
  teacher: {
    select: { id: true, name: true },
  },
} as const;

export async function ensureNoticeColumns() {
  const statements = [
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "departmentId" TEXT`,
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "courseId" TEXT`,
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "semester" INTEGER`,
    `ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "teacherId" TEXT`,
  ];
  for (const sql of statements) {
    try {
      await prisma.$executeRawUnsafe(sql);
    } catch {
      // SQLite doesn't support IF NOT EXISTS on ALTER TABLE, and schema.prisma already has these columns locally
    }
  }
}

export async function runWithNoticeColumns<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    const msg = String(err?.message || "");
    if (
      err?.code === "P2022" ||
      msg.includes("departmentId") ||
      msg.includes("courseId") ||
      msg.includes("semester") ||
      msg.includes("teacherId")
    ) {
      await ensureNoticeColumns();
      return await fn();
    }
    throw err;
  }
}

export interface AssignedClassOption {
  courseId: string;
  courseCode: string;
  courseName: string;
  semester: number;
  label: string;
}

export async function getTeacherAssignedClasses(teacherId: string): Promise<AssignedClassOption[]> {
  const teacher = await prisma.teacher.findUnique({
    where: { id: teacherId },
    include: {
      subjects: {
        include: { course: { select: { id: true, courseId: true, courseName: true } } },
      },
      timetables: {
        include: {
          course: { select: { id: true, courseId: true, courseName: true } },
          subject: { select: { semester: true } },
        },
      },
    },
  });

  if (!teacher) return [];

  const classMap = new Map<string, AssignedClassOption>();

  for (const subj of teacher.subjects) {
    if (!subj.course) continue;
    const key = `${subj.courseId}::${subj.semester}`;
    if (!classMap.has(key)) {
      classMap.set(key, {
        courseId: subj.courseId,
        courseCode: subj.course.courseId,
        courseName: subj.course.courseName,
        semester: subj.semester,
        label: `${subj.course.courseName} (${subj.course.courseId}) - Sem ${subj.semester}`,
      });
    }
  }

  for (const tt of teacher.timetables) {
    if (!tt.course) continue;
    const sem = tt.subject?.semester ?? 1;
    const key = `${tt.courseId}::${sem}`;
    if (!classMap.has(key)) {
      classMap.set(key, {
        courseId: tt.courseId,
        courseCode: tt.course.courseId,
        courseName: tt.course.courseName,
        semester: sem,
        label: `${tt.course.courseName} (${tt.course.courseId}) - Sem ${sem}`,
      });
    }
  }

  if (teacher.isClassTeacher && teacher.classTeacherCourseId) {
    const sem = teacher.classTeacherSemester || 1;
    const key = `${teacher.classTeacherCourseId}::${sem}`;
    if (!classMap.has(key)) {
      const course = await prisma.course.findUnique({
        where: { id: teacher.classTeacherCourseId },
        select: { id: true, courseId: true, courseName: true },
      });
      if (course) {
        classMap.set(key, {
          courseId: course.id,
          courseCode: course.courseId,
          courseName: course.courseName,
          semester: sem,
          label: `${course.courseName} (${course.courseId}) - Sem ${sem}`,
        });
      }
    }
  }

  return Array.from(classMap.values()).sort(
    (a, b) => a.courseName.localeCompare(b.courseName) || a.semester - b.semester
  );
}

export async function listNoticesWithDepartment(departmentId?: string | null, take?: number) {
  const where = departmentId
    ? { teacherId: null, courseId: null, OR: [{ departmentId: null }, { departmentId }] }
    : undefined;

  return runWithNoticeColumns(() =>
    prisma.notice.findMany({
      where,
      include: noticeInclude,
      orderBy: { date: "desc" },
      ...(take ? { take } : {}),
    })
  );
}

export async function listNoticesForStudent(
  params: { departmentId?: string | null; courseId?: string | null; semester?: number | null },
  take?: number
) {
  const orConditions: any[] = [{ departmentId: null, courseId: null, teacherId: null }];
  if (params.departmentId) {
    orConditions.push({ departmentId: params.departmentId, courseId: null, teacherId: null });
  }
  if (params.courseId && params.semester != null) {
    orConditions.push({ courseId: params.courseId, semester: params.semester });
  }

  return runWithNoticeColumns(() =>
    prisma.notice.findMany({
      where: { OR: orConditions },
      include: noticeInclude,
      orderBy: { date: "desc" },
      ...(take ? { take } : {}),
    })
  );
}

export async function listNoticesForTeacher(teacherId: string, departmentId?: string | null) {
  const orConditions: any[] = [{ departmentId: null, courseId: null, teacherId: null }, { teacherId }];
  if (departmentId) {
    orConditions.push({ departmentId, courseId: null, teacherId: null });
  }

  return runWithNoticeColumns(() =>
    prisma.notice.findMany({
      where: { OR: orConditions },
      include: noticeInclude,
      orderBy: { date: "desc" },
    })
  );
}
