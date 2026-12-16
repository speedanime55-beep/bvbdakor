import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email or ID is required"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "TEACHER", "STUDENT", "DEVELOPER"]),
  rememberMe: z.boolean().optional(),
});

export const studentSchema = z.object({
  studentId: z.string().min(3, "Student ID must be at least 3 characters"),
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  departmentId: z.string().min(1, "Department is required"),
  courseId: z.string().min(1, "Course is required"),
  semester: z.coerce.number().min(1).max(8),
  year: z.coerce.number().min(1).max(4),
  enrollmentNumber: z.string().min(4, "Enrollment number is required"),
  category: z.string().optional(),
  address: z.string().optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  isClassTeacher: z.boolean().optional(),
  classTeacherCourseId: z.string().optional().nullable(),
  classTeacherSemester: z.number().or(z.string()).optional().nullable(),
});

export const teacherSchema = z.object({
  teacherId: z.string().min(3, "Teacher ID must be at least 3 characters"),
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  departmentId: z.string().min(1, "Department is required"),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  isClassTeacher: z.boolean().optional(),
  classTeacherCourseId: z.string().optional().nullable(),
  classTeacherSemester: z.number().or(z.string()).optional().nullable(),
});

export const departmentSchema = z.object({
  name: z.string().min(2, "Department name is required"),
  description: z.string().optional(),
});

export const courseSchema = z.object({
  courseId: z.string().min(2, "Course Code / ID is required"),
  courseName: z.string().min(2, "Course name is required"),
  departmentId: z.string().min(1, "Department is required"),
  duration: z.string().min(1, "Duration is required"),
});

export const subjectSchema = z.object({
  subjectId: z.string().min(2, "Subject Code / ID is required"),
  subjectName: z.string().min(2, "Subject name is required"),
  courseId: z.string().min(1, "Course is required"),
  semester: z.coerce.number().min(1).max(8),
  teacherId: z.string().optional().nullable(),
});

export const attendanceItemSchema = z.object({
  studentId: z.string(),
  status: z.enum(["PRESENT", "ABSENT", "LEAVE"]),
});

export const attendanceBulkSchema = z.object({
  subjectId: z.string().min(1, "Subject is required"),
  date: z.string().min(1, "Date is required"),
  records: z.array(attendanceItemSchema),
});

export const examSchema = z.object({
  examId: z.string().min(2, "Exam ID is required"),
  examName: z.string().min(2, "Exam Name is required"),
  subjectId: z.string().min(1, "Subject is required"),
  date: z.string().min(1, "Date is required"),
  semester: z.coerce.number().min(1).max(8),
});

export const resultItemSchema = z.object({
  studentId: z.string(),
  marks: z.coerce.number().min(0).max(100),
  grade: z.string().optional(),
});

export const resultBulkSchema = z.object({
  examId: z.string().min(1, "Exam is required"),
  subjectId: z.string().min(1, "Subject is required"),
  records: z.array(resultItemSchema),
});

export const assignmentSchema = z.object({
  assignmentId: z.string().min(2, "Assignment ID is required"),
  subjectId: z.string().min(1, "Subject is required"),
  title: z.string().min(3, "Title is required"),
  description: z.string().min(5, "Description is required"),
  deadline: z.string().min(1, "Deadline is required"),
  file: z.string().optional(),
});

export const assignmentSubmissionSchema = z.object({
  assignmentId: z.string().min(1, "Assignment ID is required"),
  file: z.string().min(1, "File / submission URL or content is required"),
});

export const gradeSubmissionSchema = z.object({
  marks: z.coerce.number().min(0).max(100),
  feedback: z.string().optional(),
  status: z.enum(["GRADED", "SUBMITTED", "LATE"]).default("GRADED"),
});

export const studyMaterialSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().optional(),
  subjectId: z.string().min(1, "Subject is required"),
  file: z.string().min(1, "File URL / Resource link is required"),
});

export const noticeSchema = z.object({
  noticeId: z.string().min(2, "Notice ID is required"),
  title: z.string().min(3, "Title is required"),
  description: z.string().min(5, "Description is required"),
  createdBy: z.string().min(2, "Created By is required"),
  departmentId: z.string().nullable().optional(),
  date: z.string().optional(),
});

export const teacherNoticeSchema = z.object({
  title: z.string().min(3, "Notice title must be at least 3 characters"),
  description: z.string().min(5, "Notice description must be at least 5 characters"),
  courseId: z.string().min(1, "Please select one of your assigned classes"),
  semester: z.coerce.number().int().min(1).max(12),
  date: z.string().optional(),
});

export const eventSchema = z.object({
  title: z.string().min(3, "Event title is required"),
  description: z.string().min(5, "Description is required"),
  date: z.string().min(1, "Event date is required"),
  location: z.string().min(2, "Location is required"),
  image: z.string().optional(),
});

export const feeUpdateSchema = z.object({
  totalFee: z.coerce.number().min(0),
  paidFee: z.coerce.number().min(0),
  paymentStatus: z.enum(["PAID", "PARTIALLY_PAID", "PENDING"]),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  subject: z.string().min(2, "Subject is required"),
  message: z.string().min(5, "Message must be at least 5 characters"),
});
