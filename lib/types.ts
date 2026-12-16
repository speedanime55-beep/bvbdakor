export type Role = "ADMIN" | "TEACHER" | "STUDENT";

export interface UserSession {
  userId: string;
  isClassTeacher?: boolean;
  classTeacherCourseId?: string | null;
  classTeacherSemester?: number | null;
  name: string;
  email: string;
  role: Role;
  profileId?: string;
  departmentId?: string;
  departmentName?: string;
  courseId?: string;
  semester?: number;
  profileImage?: string;
}

export interface DepartmentItem {
  id: string;
  name: string;
  description?: string | null;
  _count?: {
    courses: number;
    teachers: number;
    students: number;
  };
  createdAt?: string | Date;
}

export interface CourseItem {
  id: string;
  courseId: string;
  courseName: string;
  departmentId: string;
  department?: DepartmentItem;
  duration: string;
  _count?: {
    subjects: number;
    students: number;
  };
}

export interface TeacherItem {
  id: string;
  teacherId: string;
  name: string;
  email: string;
  phone?: string | null;
  departmentId: string;
  department?: DepartmentItem;
  profileImage?: string | null;
  userId: string;
  isClassTeacher?: boolean;
  classTeacherCourseId?: string | null;
  classTeacherSemester?: number | null;
  subjects?: SubjectItem[];
  _count?: {
    subjects: number;
    assignments: number;
    studyMaterials: number;
  };
}

export interface StudentItem {
  id: string;
  studentId: string;
  name: string;
  email: string;
  phone?: string | null;
  departmentId: string;
  department?: DepartmentItem;
  courseId: string;
  course?: CourseItem;
  semester: number;
  year: number;
  enrollmentNumber: string;
  category?: string;
  address?: string | null;
  profileImage?: string | null;
  userId: string;
  isClassTeacher?: boolean;
  classTeacherCourseId?: string | null;
  classTeacherSemester?: number | null;
  fee?: FeeItem | null;
  _count?: {
    results: number;
    submissions: number;
    campusPresences: number;
  };
}

export interface SubjectItem {
  id: string;
  subjectId: string;
  subjectName: string;
  courseId: string;
  course?: CourseItem;
  semester: number;
  teacherId?: string | null;
  teacher?: TeacherItem | null;
  _count?: {
    exams: number;
    results: number;
    assignments: number;
  };
}

export type CampusPresenceStatus = "NOT_CHECKED" | "PENDING_VERIFICATION" | "VERIFIED" | "REJECTED" | "CHECKED_OUT";

export interface CampusPresenceItem {
  id: string;
  studentId: string;
  student?: StudentItem;
  status: CampusPresenceStatus;
  requestTime: string | Date;
  verifiedBy?: string | null;
  verifiedByName?: string | null;
  verifiedByRole?: string | null;
  verifiedAt?: string | Date | null;
  checkedOutAt?: string | Date | null;
  rejectionReason?: string | null;
  date: string;
  createdAt?: string | Date;
  auditLogs?: CampusPresenceAuditItem[];
}

export interface CampusPresenceAuditItem {
  id: string;
  presenceId: string;
  studentId: string;
  action: string;
  previousStatus: string;
  newStatus: string;
  performedBy: string;
  performedByName: string;
  performedByRole: string;
  timestamp: string | Date;
  reason?: string | null;
}

export interface CampusMonitorItem {
  id: string;
  userId: string;
  isClassTeacher?: boolean;
  classTeacherCourseId?: string | null;
  classTeacherSemester?: number | null;
  teacherId?: string | null;
  assignedBy: string;
  assignedAt: string | Date;
  active: boolean;
  notes?: string | null;
  user?: { name: string; email: string; role: string };
  teacher?: { teacherId: string; department?: { name: string } };
}



export interface ExamItem {
  id: string;
  examId: string;
  examName: string;
  subjectId: string;
  subject?: SubjectItem;
  date: string | Date;
  semester: number;
  _count?: {
    results: number;
  };
}

export interface ResultItem {
  id: string;
  studentId: string;
  student?: StudentItem;
  subjectId: string;
  subject?: SubjectItem;
  examId: string;
  exam?: ExamItem;
  marks: number;
  grade: string;
}

export interface AssignmentItem {
  id: string;
  assignmentId: string;
  teacherId: string;
  teacher?: TeacherItem;
  subjectId: string;
  subject?: SubjectItem;
  title: string;
  description: string;
  deadline: string | Date;
  file?: string | null;
  submissions?: SubmissionItem[];
  _count?: {
    submissions: number;
  };
}

export interface SubmissionItem {
  id: string;
  assignmentId: string;
  assignment?: AssignmentItem;
  studentId: string;
  student?: StudentItem;
  file?: string | null;
  submittedAt: string | Date;
  status: "SUBMITTED" | "GRADED" | "LATE";
  marks?: number | null;
  feedback?: string | null;
}

export interface StudyMaterialItem {
  id: string;
  title: string;
  description?: string | null;
  subjectId: string;
  subject?: SubjectItem;
  teacherId: string;
  teacher?: TeacherItem;
  file: string;
  createdAt: string | Date;
}

export interface NoticeItem {
  id: string;
  noticeId: string;
  title: string;
  description: string;
  createdBy: string;
  departmentId?: string | null;
  department?: {
    id: string;
    name: string;
  } | null;
  courseId?: string | null;
  course?: {
    id: string;
    courseId: string;
    courseName: string;
  } | null;
  semester?: number | null;
  teacherId?: string | null;
  teacher?: {
    id: string;
    name: string;
  } | null;
  date: string | Date;
  createdAt: string | Date;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  date: string | Date;
  location: string;
  image?: string | null;
}

export interface FeeItem {
  id: string;
  studentId: string;
  student?: StudentItem;
  totalFee: number;
  paidFee: number;
  pendingFee: number;
  paymentStatus: "PAID" | "PARTIALLY_PAID" | "PENDING";
  updatedAt: string | Date;
}

export interface TimetableItem {
  id: string;
  courseId: string;
  course?: CourseItem;
  subjectId: string;
  subject?: SubjectItem;
  teacherId: string;
  teacher?: TeacherItem;
  day: string;
  startTime: string;
  endTime: string;
  room: string;
}
