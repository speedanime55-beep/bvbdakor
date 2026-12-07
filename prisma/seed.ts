import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding for BHARATIY VIDHYA BHAVAN DAKOR...");

  // Clear existing records to ensure clean idempotent seed
  await prisma.bookIssue.deleteMany();
  await prisma.book.deleteMany();
  await prisma.fee.deleteMany();
  await prisma.timetable.deleteMany();
  await prisma.assignmentSubmission.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.studyMaterial.deleteMany();
  await prisma.result.deleteMany();
  await prisma.campusPresenceAudit.deleteMany();
  await prisma.campusPresence.deleteMany();
  await prisma.campusMonitor.deleteMany();

  await prisma.exam.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.course.deleteMany();
  await prisma.student.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.department.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.event.deleteMany();
  await prisma.user.deleteMany();

  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash("admin123", salt);
  const teacherPassword = await bcrypt.hash("teacher123", salt);
  const studentPassword = await bcrypt.hash("student123", salt);

  // 1. Create Admin User
  const adminUser = await prisma.user.create({
    data: {
      name: "Dr. K. N. Trivedi (Principal)",
      email: "admin@college.com",
      passwordHash: adminPassword,
      role: "ADMIN",
      profileImage: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    },
  });
  console.log("✅ Created Admin:", adminUser.email);

  // 2. Create Departments
  const deptData = [
    {
      name: "Computer Science & Engineering",
      description: "Focusing on Software Engineering, Artificial Intelligence, Algorithms, and System Architecture.",
    },
    {
      name: "Information Technology",
      description: "Specializing in Cloud Computing, Cybersecurity, Full-Stack Development, and Enterprise Systems.",
    },
    {
      name: "Commerce & Accountancy",
      description: "Excellence in Financial Management, Auditing, Corporate Law, and Taxation.",
    },
    {
      name: "Business Administration",
      description: "Leadership, Strategic Management, Marketing, Human Resource Management, and Entrepreneurship.",
    },
    {
      name: "Science & Applied Mathematics",
      description: "Rigorous education in Pure and Applied Sciences, Mathematics, Statistics, and Physics.",
    },
  ];

  const createdDepts: Record<string, any> = {};
  for (const d of deptData) {
    const dept = await prisma.department.create({ data: d });
    createdDepts[d.name] = dept;
  }
  console.log("✅ Created Departments:", Object.keys(createdDepts).length);

  // 3. Create Courses
  const courseData = [
    {
      courseId: "BTECH-CSE",
      courseName: "B.Tech Computer Science & Engineering",
      departmentId: createdDepts["Computer Science & Engineering"].id,
      duration: "4 Years",
    },
    {
      courseId: "BTECH-IT",
      courseName: "B.Tech Information Technology",
      departmentId: createdDepts["Information Technology"].id,
      duration: "4 Years",
    },
    {
      courseId: "BCA",
      courseName: "Bachelor of Computer Applications",
      departmentId: createdDepts["Computer Science & Engineering"].id,
      duration: "3 Years",
    },
    {
      courseId: "BCOM",
      courseName: "Bachelor of Commerce (Honours)",
      departmentId: createdDepts["Commerce & Accountancy"].id,
      duration: "3 Years",
    },
    {
      courseId: "BBA",
      courseName: "Bachelor of Business Administration",
      departmentId: createdDepts["Business Administration"].id,
      duration: "3 Years",
    },
    {
      courseId: "MSC-DS",
      courseName: "M.Sc Data Science & Analytics",
      departmentId: createdDepts["Science & Applied Mathematics"].id,
      duration: "2 Years",
    },
  ];

  const createdCourses: Record<string, any> = {};
  for (const c of courseData) {
    const course = await prisma.course.create({ data: c });
    createdCourses[c.courseId] = course;
  }
  console.log("✅ Created Courses:", Object.keys(createdCourses).length);

  // 4. Create Teachers (5+ Teachers)
  const teacherSeed = [
    {
      teacherId: "TCH-101",
      name: "Dr. Rajesh Sharma",
      email: "dr.sharma@college.com",
      phone: "+91 98251 23456",
      departmentId: createdDepts["Computer Science & Engineering"].id,
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    },
    {
      teacherId: "TCH-102",
      name: "Prof. Priya Patel",
      email: "prof.patel@college.com",
      phone: "+91 98252 34567",
      departmentId: createdDepts["Information Technology"].id,
      profileImage: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    },
    {
      teacherId: "TCH-103",
      name: "Dr. Amit Mehta",
      email: "dr.mehta@college.com",
      phone: "+91 98253 45678",
      departmentId: createdDepts["Business Administration"].id,
      profileImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    },
    {
      teacherId: "TCH-104",
      name: "Prof. Neha Joshi",
      email: "prof.joshi@college.com",
      phone: "+91 98254 56789",
      departmentId: createdDepts["Commerce & Accountancy"].id,
      profileImage: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=150&auto=format&fit=crop&q=80",
    },
    {
      teacherId: "TCH-105",
      name: "Dr. Sanjay Desai",
      email: "dr.desai@college.com",
      phone: "+91 98255 67890",
      departmentId: createdDepts["Science & Applied Mathematics"].id,
      profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    },
  ];

  const createdTeachers: Record<string, any> = {};
  for (const t of teacherSeed) {
    const user = await prisma.user.create({
      data: {
        name: t.name,
        email: t.email,
        passwordHash: teacherPassword,
        role: "TEACHER",
        profileImage: t.profileImage,
      },
    });

    const teacher = await prisma.teacher.create({
      data: {
        teacherId: t.teacherId,
        name: t.name,
        email: t.email,
        phone: t.phone,
        departmentId: t.departmentId,
        profileImage: t.profileImage,
        userId: user.id,
      },
    });
    createdTeachers[t.teacherId] = teacher;
  }
  console.log("✅ Created Teachers:", Object.keys(createdTeachers).length);

  // 5. Create Subjects
  const subjectData = [
    {
      subjectId: "CS501",
      subjectName: "Data Structures & Algorithms",
      courseId: createdCourses["BTECH-CSE"].id,
      semester: 5,
      teacherId: createdTeachers["TCH-101"].id,
    },
    {
      subjectId: "CS502",
      subjectName: "Database Management Systems",
      courseId: createdCourses["BTECH-CSE"].id,
      semester: 5,
      teacherId: createdTeachers["TCH-101"].id,
    },
    {
      subjectId: "IT501",
      subjectName: "Cloud Computing & DevOps",
      courseId: createdCourses["BTECH-IT"].id,
      semester: 5,
      teacherId: createdTeachers["TCH-102"].id,
    },
    {
      subjectId: "IT502",
      subjectName: "Full Stack Web Development",
      courseId: createdCourses["BTECH-IT"].id,
      semester: 5,
      teacherId: createdTeachers["TCH-102"].id,
    },
    {
      subjectId: "BBA301",
      subjectName: "Corporate Strategic Management",
      courseId: createdCourses["BBA"].id,
      semester: 3,
      teacherId: createdTeachers["TCH-103"].id,
    },
    {
      subjectId: "COM301",
      subjectName: "Financial Accounting & Auditing",
      courseId: createdCourses["BCOM"].id,
      semester: 3,
      teacherId: createdTeachers["TCH-104"].id,
    },
    {
      subjectId: "MATH501",
      subjectName: "Applied Statistics & Probability",
      courseId: createdCourses["BTECH-CSE"].id,
      semester: 5,
      teacherId: createdTeachers["TCH-105"].id,
    },
    {
      subjectId: "BCA301",
      subjectName: "Object Oriented Programming (Java)",
      courseId: createdCourses["BCA"].id,
      semester: 3,
      teacherId: createdTeachers["TCH-101"].id,
    },
  ];

  const createdSubjects: Record<string, any> = {};
  for (const s of subjectData) {
    const subject = await prisma.subject.create({ data: s });
    createdSubjects[s.subjectId] = subject;
  }
  console.log("✅ Created Subjects:", Object.keys(createdSubjects).length);

  // 6. Create Students (20+ Students)
  const studentNames = [
    { name: "Aarav Shah", email: "student1@college.com", course: "BTECH-CSE", dept: "Computer Science & Engineering", sem: 5, year: 3 },
    { name: "Diya Patel", email: "student2@college.com", course: "BTECH-CSE", dept: "Computer Science & Engineering", sem: 5, year: 3 },
    { name: "Rohan Joshi", email: "student3@college.com", course: "BTECH-IT", dept: "Information Technology", sem: 5, year: 3 },
    { name: "Ananya Verma", email: "student4@college.com", course: "BCA", dept: "Computer Science & Engineering", sem: 3, year: 2 },
    { name: "Kabir Dave", email: "student5@college.com", course: "BCOM", dept: "Commerce & Accountancy", sem: 3, year: 2 },
    { name: "Ishaan Mehta", email: "student6@college.com", course: "BBA", dept: "Business Administration", sem: 3, year: 2 },
    { name: "Meera Trivedi", email: "student7@college.com", course: "BTECH-CSE", dept: "Computer Science & Engineering", sem: 5, year: 3 },
    { name: "Aditya Bhatt", email: "student8@college.com", course: "BTECH-CSE", dept: "Computer Science & Engineering", sem: 5, year: 3 },
    { name: "Pooja Solanki", email: "student9@college.com", course: "BTECH-IT", dept: "Information Technology", sem: 5, year: 3 },
    { name: "Vivek Parmar", email: "student10@college.com", course: "BTECH-IT", dept: "Information Technology", sem: 5, year: 3 },
    { name: "Sanya Kapadia", email: "student11@college.com", course: "BBA", dept: "Business Administration", sem: 3, year: 2 },
    { name: "Devansh Raval", email: "student12@college.com", course: "BCOM", dept: "Commerce & Accountancy", sem: 3, year: 2 },
    { name: "Khushi Panchal", email: "student13@college.com", course: "BCA", dept: "Computer Science & Engineering", sem: 3, year: 2 },
    { name: "Harsh Thakkar", email: "student14@college.com", course: "BTECH-CSE", dept: "Computer Science & Engineering", sem: 5, year: 3 },
    { name: "Riya Soni", email: "student15@college.com", course: "BTECH-CSE", dept: "Computer Science & Engineering", sem: 5, year: 3 },
    { name: "Yash Vaghela", email: "student16@college.com", course: "BTECH-IT", dept: "Information Technology", sem: 5, year: 3 },
    { name: "Bhavya Prajapati", email: "student17@college.com", course: "MSC-DS", dept: "Science & Applied Mathematics", sem: 3, year: 2 },
    { name: "Tanvi Chauhan", email: "student18@college.com", course: "BCOM", dept: "Commerce & Accountancy", sem: 3, year: 2 },
    { name: "Manan Pandya", email: "student19@college.com", course: "BBA", dept: "Business Administration", sem: 3, year: 2 },
    { name: "Rachna Shukla", email: "student20@college.com", course: "BTECH-CSE", dept: "Computer Science & Engineering", sem: 5, year: 3 },
    { name: "Kunal Makwana", email: "student21@college.com", course: "BTECH-IT", dept: "Information Technology", sem: 5, year: 3 },
  ];

  const createdStudents: any[] = [];
  let index = 1;
  for (const s of studentNames) {
    const user = await prisma.user.create({
      data: {
        name: s.name,
        email: s.email,
        passwordHash: studentPassword,
        role: "STUDENT",
        profileImage: `https://images.unsplash.com/photo-${1500000000000 + index * 3421}?w=150&auto=format&fit=crop&q=80`,
      },
    });

    const student = await prisma.student.create({
      data: {
        studentId: `STU-2024-${String(index).padStart(3, "0")}`,
        name: s.name,
        email: s.email,
        phone: `+91 972${String(1000000 + index * 4321).slice(0, 7)}`,
        departmentId: createdDepts[s.dept].id,
        courseId: createdCourses[s.course].id,
        semester: s.sem,
        year: s.year,
        enrollmentNumber: `BVB${s.sem}0${String(index).padStart(4, "0")}`,
        address: `${10 + index}, Bhavan's Enclave, Station Road, Dakor, Gujarat - 388225`,
        profileImage: `https://images.unsplash.com/photo-${1500000000000 + index * 3421}?w=150&auto=format&fit=crop&q=80`,
        userId: user.id,
      },
    });
    createdStudents.push(student);

    // Fee record for each student
    const totalFee = s.course.startsWith("BTECH") ? 75000 : 50000;
    const isPaid = index % 3 === 0;
    const isPartial = index % 3 === 1;
    const paidFee = isPaid ? totalFee : isPartial ? totalFee / 2 : 0;
    const pendingFee = totalFee - paidFee;
    const paymentStatus = isPaid ? "PAID" : isPartial ? "PARTIALLY_PAID" : "PENDING";

    await prisma.fee.create({
      data: {
        studentId: student.id,
        totalFee,
        paidFee,
        pendingFee,
        paymentStatus,
      },
    });

    index++;
  }
  console.log("✅ Created Students & Fees:", createdStudents.length);

  // 7. Create Timetables
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  for (const day of days) {
    await prisma.timetable.create({
      data: {
        courseId: createdCourses["BTECH-CSE"].id,
        subjectId: createdSubjects["CS501"].id,
        teacherId: createdTeachers["TCH-101"].id,
        day,
        startTime: "09:00 AM",
        endTime: "10:00 AM",
        room: "Hall 201",
      },
    });
    await prisma.timetable.create({
      data: {
        courseId: createdCourses["BTECH-CSE"].id,
        subjectId: createdSubjects["CS502"].id,
        teacherId: createdTeachers["TCH-101"].id,
        day,
        startTime: "10:15 AM",
        endTime: "11:15 AM",
        room: "Computer Lab 3",
      },
    });
    await prisma.timetable.create({
      data: {
        courseId: createdCourses["BTECH-IT"].id,
        subjectId: createdSubjects["IT501"].id,
        teacherId: createdTeachers["TCH-102"].id,
        day,
        startTime: "11:30 AM",
        endTime: "12:30 PM",
        room: "Cloud Computing Lab",
      },
    });
  }
  console.log("✅ Created Timetable schedule");

  // (Old attendance model removed - replaced by Campus Presence system)
  // Variables needed for exams/results/assignments
  const dsaSubject = createdSubjects["CS501"];
  const dbmsSubject = createdSubjects["CS502"];
  const cseStudents = createdStudents.filter((_, i) => [0, 1, 6, 7, 13, 14, 19].includes(i));

  // 9. Create Exams
  const exam1 = await prisma.exam.create({
    data: {
      examId: "EXAM-2026-MID-01",
      examName: "Mid-Semester Theory Examination 2026",
      subjectId: dsaSubject.id,
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      semester: 5,
    },
  });

  const exam2 = await prisma.exam.create({
    data: {
      examId: "EXAM-2026-MID-02",
      examName: "Database Systems Midterm Assessment",
      subjectId: dbmsSubject.id,
      date: new Date(Date.now() + 17 * 24 * 60 * 60 * 1000),
      semester: 5,
    },
  });

  const exam3 = await prisma.exam.create({
    data: {
      examId: "EXAM-2025-END-01",
      examName: "End-Semester Final Assessment 2025",
      subjectId: dsaSubject.id,
      date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      semester: 4,
    },
  });
  console.log("✅ Created Exams");

  // 10. Create Results for End-Sem Exam
  const marksList = [92, 88, 85, 79, 94, 68, 74];
  for (let i = 0; i < cseStudents.length; i++) {
    const marks = marksList[i % marksList.length];
    const grade = marks >= 85 ? "A+" : marks >= 75 ? "A" : marks >= 65 ? "B" : "C";
    await prisma.result.create({
      data: {
        studentId: cseStudents[i].id,
        subjectId: dsaSubject.id,
        examId: exam3.id,
        marks,
        grade,
      },
    });
  }
  console.log("✅ Created Exam Results");

  // 11. Create Assignments & Submissions
  const assign1 = await prisma.assignment.create({
    data: {
      assignmentId: "ASG-CS501-01",
      teacherId: createdTeachers["TCH-101"].id,
      subjectId: dsaSubject.id,
      title: "Binary Search Tree & Balanced AVL Tree Implementations",
      description: "Implement AVL Tree with automatic left/right balancing rotations and node deletion in C++ or Java with time complexity proofs.",
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      file: "https://bvb-dakor.ac.in/materials/dsa-assignment-1.pdf",
    },
  });

  const assign2 = await prisma.assignment.create({
    data: {
      assignmentId: "ASG-CS502-01",
      teacherId: createdTeachers["TCH-101"].id,
      subjectId: dbmsSubject.id,
      title: "Relational Database Normalization & Complex SQL Optimization",
      description: "Design 3NF and BCNF normalized schema for a university ERP and write optimized indexing queries.",
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      file: "https://bvb-dakor.ac.in/materials/dbms-assignment-1.pdf",
    },
  });

  // Student 1 (Aarav) submitted assign1
  await prisma.assignmentSubmission.create({
    data: {
      assignmentId: assign1.id,
      studentId: cseStudents[0].id,
      file: "https://github.com/aarav-shah/bvb-dsa-avl-tree.zip",
      status: "GRADED",
      marks: 95,
      feedback: "Outstanding AVL rotation logic and clean time complexity analysis!",
    },
  });

  // Student 2 (Diya) submitted assign1
  await prisma.assignmentSubmission.create({
    data: {
      assignmentId: assign1.id,
      studentId: cseStudents[1].id,
      file: "https://github.com/diya-patel/dsa-assignment-avl.pdf",
      status: "SUBMITTED",
    },
  });
  console.log("✅ Created Assignments & Submissions");

  // 12. Create Study Materials
  await prisma.studyMaterial.create({
    data: {
      title: "Complete DSA Module 1-3: Trees, Graphs & Dynamic Programming",
      description: "Comprehensive lecture slides, algorithmic walkthroughs, and practice interview questions.",
      subjectId: dsaSubject.id,
      teacherId: createdTeachers["TCH-101"].id,
      file: "https://bvb-dakor.ac.in/materials/dsa-module-complete.pdf",
    },
  });

  await prisma.studyMaterial.create({
    data: {
      title: "DBMS Query Tuning, ACID Transactions & Indexing Handout",
      description: "Practical guide to B-Tree indexes, WAL logging, and query execution plans in PostgreSQL.",
      subjectId: dbmsSubject.id,
      teacherId: createdTeachers["TCH-101"].id,
      file: "https://bvb-dakor.ac.in/materials/dbms-tuning-notes.pdf",
    },
  });

  await prisma.studyMaterial.create({
    data: {
      title: "Cloud Infrastructure as Code with Terraform & Kubernetes",
      description: "Architecture diagrams and hands-on lab instructions for container orchestration.",
      subjectId: createdSubjects["IT501"].id,
      teacherId: createdTeachers["TCH-102"].id,
      file: "https://bvb-dakor.ac.in/materials/cloud-k8s-handbook.pdf",
    },
  });
  console.log("✅ Created Study Materials");

  // 13. Create Notices
  const notices = [
    {
      noticeId: "NTC-2026-001",
      title: "Mid-Semester Examination Schedule for Academic Year 2026",
      description: "The Mid-Semester examinations for all UG and PG programs will commence from the 1st of next month. Students must carry their official BVB ID card and hall tickets.",
      createdBy: "Controller of Examinations",
      date: new Date(),
    },
    {
      noticeId: "NTC-2026-002",
      title: "Campus Recruitment Drive: Top IT & Consulting Firms",
      description: "Eligible 7th & 5th semester students with CGPA >= 7.5 are invited to register for upcoming campus placement rounds by Microsoft, TCS, and Infosys.",
      createdBy: "Training & Placement Cell",
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      noticeId: "NTC-2026-003",
      title: "Annual Sports & Cultural Festival 'Bhavanotsav 2026'",
      description: "Registrations are now open for Cricket, Football, Chess, Debate, Music, and Drama competitions. Contact your department student coordinators.",
      createdBy: "Dean of Student Affairs",
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  ];

  for (const n of notices) {
    await prisma.notice.create({ data: n });
  }
  console.log("✅ Created Notices");

  // 14. Create Events
  const events = [
    {
      title: "National Tech Symposium: AI & Next-Gen Computing",
      description: "Two-day conference featuring keynotes from industry leaders, paper presentations, and a 24-hour hackathon with cash prizes up to ₹1,00,000.",
      date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      location: "Main Auditorium & Computing Labs, BVB Dakor",
      image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80",
    },
    {
      title: "Bhavanotsav 2026 - Annual Cultural Gala",
      description: "A grand celebration of arts, music, dance performances, fashion parade, and celebrity music night for all students and alumni.",
      date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      location: "Bhavan's Open Air Amphitheatre, Dakor",
      image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80",
    },
    {
      title: "Alumni Meet & Corporate Leadership Summit",
      description: "Reconnecting distinguished alumni across global enterprises with current students for mentorship and internship opportunities.",
      date: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
      location: "Bhavan's Heritage Conference Hall",
      image: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&auto=format&fit=crop&q=80",
    },
  ];

  for (const e of events) {
    await prisma.event.create({ data: e });
  }
  console.log("✅ Created Events");

  // 13. Create Central Library Books
  const booksData = [
    {
      isbn: "978-0131103627",
      title: "The C Programming Language (2nd Edition)",
      author: "Brian W. Kernighan, Dennis M. Ritchie",
      publisher: "Prentice Hall",
      category: "Computer Science",
      edition: "2nd Edition",
      copies: 8,
      availableCopies: 7,
      shelfLocation: "Stack CS-A1",
      coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300&auto=format&fit=crop&q=80",
    },
    {
      isbn: "978-0262033848",
      title: "Introduction to Algorithms (CLRS 3rd Edition)",
      author: "Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest",
      publisher: "MIT Press",
      category: "Computer Science",
      edition: "3rd Edition",
      copies: 12,
      availableCopies: 10,
      shelfLocation: "Stack CS-B4",
      coverImage: "https://images.unsplash.com/photo-1532012164546-f432f2e37b29?w=300&auto=format&fit=crop&q=80",
    },
    {
      isbn: "978-0133594140",
      title: "Clean Code: A Handbook of Agile Software Craftsmanship",
      author: "Robert C. Martin",
      publisher: "Prentice Hall",
      category: "Software Engineering",
      edition: "1st Edition",
      copies: 6,
      availableCopies: 5,
      shelfLocation: "Stack CS-C2",
      coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&auto=format&fit=crop&q=80",
    },
    {
      isbn: "978-0078022159",
      title: "Database System Concepts (6th Edition)",
      author: "Abraham Silberschatz, Henry F. Korth, S. Sudarshan",
      publisher: "McGraw-Hill",
      category: "Information Technology",
      edition: "6th Edition",
      copies: 10,
      availableCopies: 9,
      shelfLocation: "Stack IT-A3",
      coverImage: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=300&auto=format&fit=crop&q=80",
    },
    {
      isbn: "978-0132126953",
      title: "Computer Networks (5th Edition)",
      author: "Andrew S. Tanenbaum, David J. Wetherall",
      publisher: "Pearson",
      category: "Computer Science",
      edition: "5th Edition",
      copies: 7,
      availableCopies: 7,
      shelfLocation: "Stack CS-D1",
      coverImage: "https://images.unsplash.com/photo-1507842229451-4f74d0811b7d?w=300&auto=format&fit=crop&q=80",
    },
    {
      isbn: "978-0134494166",
      title: "Artificial Intelligence: A Modern Approach (4th Edition)",
      author: "Stuart Russell, Peter Norvig",
      publisher: "Pearson",
      category: "Artificial Intelligence",
      edition: "4th Edition",
      copies: 5,
      availableCopies: 4,
      shelfLocation: "Stack AI-1",
      coverImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&auto=format&fit=crop&q=80",
    },
    {
      isbn: "978-0073383095",
      title: "Principles of Corporate Finance (12th Edition)",
      author: "Richard A. Brealey, Stewart C. Myers, Franklin Allen",
      publisher: "McGraw-Hill Education",
      category: "Commerce & Finance",
      edition: "12th Edition",
      copies: 8,
      availableCopies: 8,
      shelfLocation: "Stack COM-2",
      coverImage: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=300&auto=format&fit=crop&q=80",
    },
    {
      isbn: "978-0470458211",
      title: "Advanced Engineering Mathematics (10th Edition)",
      author: "Erwin Kreyszig",
      publisher: "Wiley",
      category: "Mathematics",
      edition: "10th Edition",
      copies: 15,
      availableCopies: 14,
      shelfLocation: "Stack MATH-B",
      coverImage: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=300&auto=format&fit=crop&q=80",
    },
  ];

  const createdBooks = [];
  for (const b of booksData) {
    const book = await prisma.book.create({ data: b });
    createdBooks.push(book);
  }
  console.log(`✅ Created Library Books: ${createdBooks.length}`);

  // Create sample active book loans
  const student1 = createdStudents[0]; // Aarav Shah
  const student2 = createdStudents[1]; // Diya Patel
  const teacher1 = createdTeachers["TCH-101"]; // Dr. Rajesh Sharma

  await prisma.bookIssue.create({
    data: {
      bookId: createdBooks[0].id,
      studentId: student1.id,
      borrowerType: "STUDENT",
      borrowerName: student1.name,
      issueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
      status: "ISSUED",
    },
  });

  await prisma.bookIssue.create({
    data: {
      bookId: createdBooks[1].id,
      studentId: student2.id,
      borrowerType: "STUDENT",
      borrowerName: student2.name,
      issueDate: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      status: "OVERDUE",
      fine: 20, // ₹5 per day for 4 days
    },
  });

  await prisma.bookIssue.create({
    data: {
      bookId: createdBooks[5].id,
      teacherId: teacher1.id,
      borrowerType: "TEACHER",
      borrowerName: teacher1.name,
      issueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      dueDate: new Date(Date.now() + 27 * 24 * 60 * 60 * 1000),
      status: "ISSUED",
    },
  });

  console.log("✅ Created Library Book Circulation Loans");

  // 10. Create Campus Monitor (Dr. Rajesh Sharma as Campus Monitor)
  const firstTeacher = createdTeachers["TCH-101"];
  if (firstTeacher) {
    const firstTeacherUser = await prisma.user.findUnique({ where: { email: "dr.sharma@college.com" } });
    if (firstTeacherUser) {
      await prisma.campusMonitor.create({
        data: {
          userId: firstTeacherUser.id,
          teacherId: firstTeacher.id,
          assignedBy: adminUser.id,
          assignedAt: new Date(),
          active: true,
          notes: "Primary campus monitor - Main Block",
        },
      });
      console.log("✅ Created Campus Monitor: Dr. Rajesh Sharma");
    }
  }

  console.log("🎉 Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
