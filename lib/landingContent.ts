import { prisma } from "@/lib/db";

export interface LandingStatItem {
  value: string;
  label: string;
  highlight?: boolean;
}

export interface LandingCourseItem {
  id: string;
  name: string;
  dept: string;
  duration: string;
  seats: string;
  degree: string;
  description: string;
  eligibility: string;
  highlights: string[];
}

export interface LandingDepartmentItem {
  name: string;
  code: string;
  courses: string;
  facultyCount: string;
  description: string;
  iconKey: "laptop" | "layers" | "book" | "building" | "lightbulb" | "award";
}

export interface LandingFacultyItem {
  name: string;
  role: string;
  qualification: string;
  dept: string;
  experience: string;
  image: string;
}

export interface LandingNoticeItem {
  id: string;
  title: string;
  date: string;
  dept: string;
  summary: string;
  content: string;
}

export interface LandingEventItem {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  image: string;
  description: string;
}

export interface LandingTestimonialItem {
  role: string;
  target: string;
  quote: string;
  author: string;
  dept: string;
}

export interface LandingFaqItem {
  q: string;
  a: string;
}

export interface LandingPageContent {
  hero: {
    badge: string;
    titleMain: string;
    titleHighlight: string;
    tagline: string;
    description: string;
    campusImageUrl: string;
    campusTag: string;
    campusHeadline: string;
    admissionsBadge: string;
    admissionsSubtext: string;
    stats: LandingStatItem[];
  };
  about: {
    badge: string;
    heading: string;
    description: string;
    imageUrl: string;
    legacyYears: string;
    legacyText: string;
    missionTitle: string;
    missionText: string;
    visionTitle: string;
    visionText: string;
    principalQuote: string;
    principalName: string;
    principalTitle: string;
    principalInitials: string;
  };
  coursesSection: {
    badge: string;
    heading: string;
    subheading: string;
    items: LandingCourseItem[];
  };
  departmentsSection: {
    badge: string;
    heading: string;
    subheading: string;
    items: LandingDepartmentItem[];
  };
  facultySection: {
    badge: string;
    heading: string;
    subheading: string;
    items: LandingFacultyItem[];
  };
  notices: LandingNoticeItem[];
  events: LandingEventItem[];
  contact: {
    badge: string;
    heading: string;
    subheading: string;
    institutionName: string;
    address: string;
    phone: string;
    email: string;
    hours: string;
    mapCityLabel: string;
    mapImageUrl: string;
    mapLandmark: string;
    footerDescription: string;
    accreditationText: string;
  };
  reviewsSection: {
    badge: string;
    heading: string;
    subheading: string;
    items: LandingTestimonialItem[];
  };
  faqSection: {
    badge: string;
    heading: string;
    subheading: string;
    items: LandingFaqItem[];
  };
}

export const LANDING_CONTENT_KEY = "landing_page";

export const DEFAULT_LANDING_CONTENT: LandingPageContent = {
  hero: {
    badge: "NAAC 'A+' Accredited Institution",
    titleMain: "BHARTIYA VIDYA BHAVAN",
    titleHighlight: "DAKOR",
    tagline: '"Empowering Students. Building Futures."',
    description:
      "Welcome to the official digital campus of Bhartiya Vidya Bhavan Dakor. Combining deep-rooted cultural values with cutting-edge academic excellence in Engineering, Computing, Commerce, Management, and Pure Sciences.",
    campusImageUrl:
      "https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=800&auto=format&fit=crop&q=80",
    campusTag: "Bhavan's Heritage Campus",
    campusHeadline: "World-Class Research & Innovation Labs",
    admissionsBadge: "Admissions Open 2026-27",
    admissionsSubtext: "UG & PG Applications Live",
    stats: [
      { value: "5000+", label: "Students Enrolled", highlight: false },
      { value: "98%", label: "Placement Rate", highlight: true },
      { value: "250+", label: "Distinguished Faculty", highlight: false },
    ],
  },
  about: {
    badge: "About The College",
    heading: "Fostering Universal Knowledge, Integrity & Modern Innovation",
    description:
      'Bhartiya Vidya Bhavan Dakor stands as a premier seat of higher learning in Gujarat, carrying forward Kulapati Dr. K. M. Munshi’s eternal motto: "Let noble thoughts come to us from all directions".',
    imageUrl:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80",
    legacyYears: "85+ Years",
    legacyText:
      "Of national legacy in shaping enlightened minds under Bhartiyaa Vidya Bhavan.",
    missionTitle: "Our Mission",
    missionText:
      "To deliver multidisciplinary education that combines technological prowess, scientific reasoning, and strong ethical values.",
    visionTitle: "Our Vision",
    visionText:
      "To emerge as a nationally celebrated center for cutting-edge research, startup innovation, and industry-aligned education.",
    principalQuote:
      '"At BVB Dakor, we do not merely impart textbook knowledge; we ignite the spark of critical thinking, moral responsibility, and global leadership in every student."',
    principalName: "Dr. K. N. Trivedi",
    principalTitle: "Principal, Bhartiya Vidya Bhavan Dakor",
    principalInitials: "KT",
  },
  coursesSection: {
    badge: "Academic Degrees",
    heading: "Undergraduate & Postgraduate Programs",
    subheading:
      "Industry-aligned curricula designed with leading global universities and Fortune 500 corporate recruiters.",
    items: [
      {
        id: "btech-cse",
        name: "B.Tech Computer Science & Engineering",
        dept: "Computer Science & Engineering",
        duration: "4 Years (8 Semesters)",
        seats: "120 Seats",
        degree: "Undergraduate Degree",
        description:
          "Comprehensive program covering Core Algorithms, Distributed Cloud Computing, Artificial Intelligence, Machine Learning, Full-Stack Architecture, and Cybersecurity.",
        eligibility: "10+2 with Physics, Mathematics & Chemistry (Min 60%)",
        highlights: [
          "AI/ML Research Lab",
          "100% Placement Support",
          "Industry Capstone Projects",
        ],
      },
      {
        id: "btech-it",
        name: "B.Tech Information Technology",
        dept: "Information Technology",
        duration: "4 Years (8 Semesters)",
        seats: "60 Seats",
        degree: "Undergraduate Degree",
        description:
          "Specialized in Cloud Infrastructure, DevOps, Mobile Computing, Web Technologies, Database Systems, and Enterprise Software Development.",
        eligibility: "10+2 with Science stream (Min 55%)",
        highlights: [
          "Cloud DevOps Specialization",
          "Industry Hackathons",
          "Live Client Internships",
        ],
      },
      {
        id: "bca",
        name: "Bachelor of Computer Applications (BCA)",
        dept: "Computer Science & Engineering",
        duration: "3 Years (6 Semesters)",
        seats: "80 Seats",
        degree: "Undergraduate Degree",
        description:
          "Practical oriented curriculum focused on Object-Oriented Software Design, Python, Java, Modern Web Frameworks, Database Administration, and UI/UX.",
        eligibility: "10+2 in any stream with Mathematics/Statistics/Business Maths",
        highlights: [
          "Hands-on Coding Labs",
          "Startup Incubation Cell",
          "Corporate Mentorship",
        ],
      },
      {
        id: "bcom",
        name: "Bachelor of Commerce (B.Com Honours)",
        dept: "Commerce & Accountancy",
        duration: "3 Years (6 Semesters)",
        seats: "120 Seats",
        degree: "Undergraduate Degree",
        description:
          "In-depth mastery in Corporate Accounting, Direct & Indirect Taxation, Financial Markets, Business Law, Auditing, and Investment Management.",
        eligibility: "10+2 Commerce or Science (Min 50%)",
        highlights: [
          "CA/CS Foundation Coaching",
          "FinTech & Tally Lab",
          "Banking Career Track",
        ],
      },
      {
        id: "bba",
        name: "Bachelor of Business Administration (BBA)",
        dept: "Business Administration",
        duration: "3 Years (6 Semesters)",
        seats: "90 Seats",
        degree: "Undergraduate Degree",
        description:
          "Dynamic management education empowering future executives in Strategic Leadership, Digital Marketing, Human Resource Management, and Entrepreneurship.",
        eligibility: "10+2 in any stream (Min 50%)",
        highlights: [
          "Case Study Pedagogy",
          "CEO Speaker Series",
          "Incubation Grant Access",
        ],
      },
      {
        id: "msc-ds",
        name: "M.Sc Data Science & Big Data Analytics",
        dept: "Science & Applied Mathematics",
        duration: "2 Years (4 Semesters)",
        seats: "40 Seats",
        degree: "Postgraduate Degree",
        description:
          "Advanced post-graduate program covering Statistical Inference, Deep Learning, Big Data Pipelines with Apache Spark, Predictive Modeling, and NLP.",
        eligibility: "B.Sc/BCA/B.Tech with Mathematics/Statistics background",
        highlights: [
          "High-Performance Computing GPUs",
          "Research Paper Publication",
          "Tier-1 Analytics Placements",
        ],
      },
    ],
  },
  departmentsSection: {
    badge: "Academic Pillars",
    heading: "Specialized Academic Departments",
    subheading:
      "Each department is backed by dedicated computing clusters, corporate advisory boards, and experienced researchers.",
    items: [
      {
        name: "Computer Science & Engineering",
        code: "CSE",
        courses: "B.Tech CSE, BCA",
        facultyCount: "35+ Faculty Members",
        description:
          "Equipped with state-of-the-art AI/ML and Robotics laboratories, high-speed fiber connectivity, and dedicated research hubs.",
        iconKey: "laptop",
      },
      {
        name: "Information Technology",
        code: "IT",
        courses: "B.Tech IT",
        facultyCount: "25+ Faculty Members",
        description:
          "Pioneering cloud computing labs, cybersecurity threat centers, and enterprise container virtualization rigs.",
        iconKey: "layers",
      },
      {
        name: "Commerce & Accountancy",
        code: "COMMERCE",
        courses: "B.Com (Honours)",
        facultyCount: "28+ Faculty Members",
        description:
          "Fostering financial acumen, corporate auditing expertise, and stock trading simulations for global commerce careers.",
        iconKey: "book",
      },
      {
        name: "Business Administration",
        code: "BBA",
        courses: "BBA, Executive Management",
        facultyCount: "22+ Faculty Members",
        description:
          "Developing strategic decision-makers through Harvard-style case analysis, venture incubators, and corporate consulting projects.",
        iconKey: "building",
      },
      {
        name: "Science & Applied Mathematics",
        code: "SCIENCE",
        courses: "M.Sc Data Science, Applied Math",
        facultyCount: "30+ Faculty Members",
        description:
          "Theoretical rigor blended with mathematical modeling, quantum computing fundamentals, and deep predictive analytics.",
        iconKey: "lightbulb",
      },
    ],
  },
  facultySection: {
    badge: "Mentorship Excellence",
    heading: "Our Distinguished Faculty",
    subheading:
      "Learn directly from Ph.D. scholars, chartered accountants, and industry-seasoned educators passionate about your success.",
    items: [
      {
        name: "Dr. K. N. Trivedi",
        role: "Principal & Academic Director",
        qualification: "Ph.D. in Computer Engineering, M.Tech (IIT)",
        dept: "Executive Administration",
        experience: "24+ Years Experience",
        image:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Dr. Rajesh Sharma",
        role: "Professor & Head of Department",
        qualification: "Ph.D. in Artificial Intelligence, M.Tech CSE",
        dept: "Computer Science & Engineering",
        experience: "18+ Years Experience",
        image:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Prof. Priya Patel",
        role: "Associate Professor",
        qualification: "M.Tech in Cloud Computing & Systems",
        dept: "Information Technology",
        experience: "12+ Years Experience",
        image:
          "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Dr. Amit Mehta",
        role: "Associate Professor",
        qualification: "Ph.D. in Corporate Finance & Governance",
        dept: "Business Administration",
        experience: "15+ Years Experience",
        image:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Prof. Neha Joshi",
        role: "Assistant Professor & CA",
        qualification: "M.Com, Chartered Accountant (ICAI)",
        dept: "Commerce & Accountancy",
        experience: "10+ Years Experience",
        image:
          "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=300&auto=format&fit=crop&q=80",
      },
      {
        name: "Dr. Sanjay Desai",
        role: "Professor of Mathematics",
        qualification: "Ph.D. in Applied Statistics & Pure Math",
        dept: "Science & Applied Mathematics",
        experience: "20+ Years Experience",
        image:
          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80",
      },
    ],
  },
  notices: [
    {
      id: "1",
      title: "Mid-Semester Examination Schedule for Academic Year 2026",
      date: "August 20, 2026",
      dept: "Examination Cell",
      summary:
        "Detailed timetable and hall ticket distribution details for all UG and PG classes.",
      content:
        "The Mid-Semester theory and practical examinations will commence from the 1st of next month. All students are advised to keep their hall tickets ready. The exam timings are 10:00 AM to 01:00 PM for the morning session and 02:00 PM to 05:00 PM for the afternoon session.",
    },
    {
      id: "2",
      title: "Annual Campus Placement Drive 2026: Tier-1 Tech Companies",
      date: "August 15, 2026",
      dept: "Training & Placement",
      summary:
        "Registration guidelines for final and pre-final year students with CGPA >= 7.5.",
      content:
        "Renowned multinational tech companies and financial institutions including Microsoft, TCS, Infosys, and HDFC Bank will visit the campus for Phase 1 campus recruitment. Eligible students must submit their updated resume on the student portal before Friday.",
    },
    {
      id: "3",
      title: "National Conference on Artificial Intelligence & Ethics",
      date: "August 10, 2026",
      dept: "Research & Development",
      summary:
        "Call for research papers and student poster submissions with cash grants.",
      content:
        "Submissions are invited for the upcoming two-day national symposium. Accepted research papers will be indexed in leading international proceedings.",
    },
    {
      id: "4",
      title: "Annual Sports & Cultural Extravaganza 'Bhavanotsav 2026'",
      date: "August 05, 2026",
      dept: "Student Welfare Cell",
      summary:
        "Registration open for inter-college tournaments and cultural performances.",
      content:
        "Bhavanotsav 2026 will feature 25+ events across Cricket, Football, Chess, Music, Dance, Coding Hackathon, and Drama. Grand trophy and certificates will be awarded to winners.",
    },
  ],
  events: [
    {
      id: "1",
      title: "National Tech Symposium: Bhavan Innovate 2026",
      date: "September 05, 2026",
      time: "09:00 AM - 05:00 PM",
      location: "Main Auditorium & Computing Labs, BVB Dakor",
      image:
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80",
      description:
        "A premier national gathering of young tech visionaries featuring hackathons, keynote tech addresses by Silicon Valley experts, and robotics challenges.",
    },
    {
      id: "2",
      title: "Bhavanotsav 2026 - Grand Annual Cultural Gala",
      date: "September 18, 2026",
      time: "05:30 PM - 10:30 PM",
      location: "Bhavan's Open Air Amphitheatre, Dakor",
      image:
        "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80",
      description:
        "A vibrant festival showcasing Gujarat's rich heritage, contemporary performing arts, fusion music bands, and celebrity guest performances.",
    },
    {
      id: "3",
      title: "Corporate Leadership & Alumni Mentorship Summit",
      date: "October 02, 2026",
      time: "10:00 AM - 04:00 PM",
      location: "Bhavan's Heritage Conference Hall",
      image:
        "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&auto=format&fit=crop&q=80",
      description:
        "Connecting distinguished Bhavan alumni occupying CXO positions in Fortune 500 companies with current students for 1-on-1 career guidance.",
    },
  ],
  contact: {
    badge: "Get In Touch",
    heading: "Contact BVB Dakor Campus",
    subheading:
      "Have questions regarding admissions, degree curriculum, or hostel accommodation? Reach out to our campus office.",
    institutionName: "Bhartiya Vidya Bhavan Dakor",
    address: "Bhavan's Campus, Station Road, Dakor - 388225, Gujarat, India",
    phone: "+91 2699 244455 / +91 98251 23456",
    email: "info@bvb-dakor.ac.in / admissions@bvb-dakor.ac.in",
    hours: "Monday to Saturday: 8:30 AM - 5:00 PM (Closed on Sundays)",
    mapCityLabel: "Dakor, Gujarat",
    mapImageUrl:
      "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=600&auto=format&fit=crop&q=80",
    mapLandmark: "500m from Dakor Railway Station",
    footerDescription:
      "Bhartiya Vidya Bhavan Dakor is committed to academic excellence, ethical values, and holistic human development, nurturing future leaders and innovators.",
    accreditationText: "NAAC 'A+' Grade Accredited Institution",
  },
  reviewsSection: {
    badge: "Student & Community Trust",
    heading: "Community & Alumni Testimonials",
    subheading:
      "Verified experiences from students, distinguished alumni, and recruiting organizations.",
    items: [
      {
        role: "Student Testimonial",
        target: "Current Student (B.Tech CSE)",
        quote:
          "“The rigorous technical curriculum combined with ethical foundation has provided remarkable practical exposure. Modern labs and supportive faculty make learning inspiring.”",
        author: "Enrolled Scholar",
        dept: "Computer Science & Engineering",
      },
      {
        role: "Alumni Testimonial",
        target: "Alumni (Class of 2024)",
        quote:
          "“BVB Dakor transformed my problem-solving ability and career trajectory. The campus placement cell supported me in securing an offer at a premier technology enterprise.”",
        author: "Proud Graduate",
        dept: "Information Technology",
      },
      {
        role: "Recruiter Feedback",
        target: "Industry Partner / Corporate Recruiter",
        quote:
          "“BVB students stand out with their solid fundamentals, hands-on engineering mindset, and exemplary discipline during technical interview drives.”",
        author: "Campus Recruiter",
        dept: "Corporate Relations",
      },
    ],
  },
  faqSection: {
    badge: "Questions & Answers",
    heading: "Frequently Asked Questions",
    subheading:
      "Clear answers to the most common queries about admissions, academics, campus facilities, and our digital ERP portal.",
    items: [
      {
        q: "What undergraduate and postgraduate courses are offered at BVB Dakor?",
        a: "Bhartiya Vidya Bhavan Dakor offers UGC & AICTE approved programmes including B.Tech in Computer Science & Engineering, Information Technology, Mechanical Engineering, Electrical Engineering, and Civil Engineering, as well as BCA, BBA, B.Com, and M.Sc. curricula aligned with Gujarat Technological University (GTU).",
      },
      {
        q: "What is the admission procedure and eligibility criteria?",
        a: "Admissions to B.Tech programmes are regulated through ACPC Gujarat based on GUJCET and JEE Main entrance scores, requiring 10+2 with Physics, Chemistry, and Mathematics (minimum 60% aggregate). Direct and merit-based admissions for BCA, BBA, and B.Com follow university guidelines.",
      },
      {
        q: "How do students and teachers access the Campus ERP Portal?",
        a: "Every admitted student and faculty member receives an official campus email login. Through the portal, students can track subject attendance, view lecture timetables, submit assignments, download curated study materials, and access semester marksheets in real time.",
      },
      {
        q: "What is the campus placement record and recruitment assistance?",
        a: "BVB Dakor maintains a strong 98% placement track record across technical departments. Our dedicated Training and Placement Cell organizes campus placement drives, technical aptitude workshops, and mock interviews with tier-1 technology and corporate recruiters.",
      },
      {
        q: "Are hostel, library, and sports facilities available on campus?",
        a: "Yes. Our 25+ acre serene campus includes secure student hostels, a state-of-the-art Central Library with 50,000+ books and IEEE e-resources, high-performance computing labs, sports grounds, and hygienic cafeteria facilities.",
      },
      {
        q: "What is BVB Dakor's policy on anti-ragging and student safety?",
        a: "Bhartiya Vidya Bhavan Dakor enforces a strict zero-tolerance policy against ragging as mandated by UGC Regulations, 2009. We have an active Anti-Ragging Committee, 24x7 emergency helpline (1800-180-5522), and confidential reporting mechanisms.",
      },
    ],
  },
};

export function mergeLandingContent(
  partial?: Partial<LandingPageContent> | null
): LandingPageContent {
  if (!partial || typeof partial !== "object") {
    return DEFAULT_LANDING_CONTENT;
  }

  return {
    hero: {
      ...DEFAULT_LANDING_CONTENT.hero,
      ...(partial.hero || {}),
      stats: Array.isArray(partial.hero?.stats)
        ? partial.hero!.stats
        : DEFAULT_LANDING_CONTENT.hero.stats,
    },
    about: {
      ...DEFAULT_LANDING_CONTENT.about,
      ...(partial.about || {}),
    },
    coursesSection: {
      ...DEFAULT_LANDING_CONTENT.coursesSection,
      ...(partial.coursesSection || {}),
      items: Array.isArray(partial.coursesSection?.items)
        ? partial.coursesSection!.items
        : DEFAULT_LANDING_CONTENT.coursesSection.items,
    },
    departmentsSection: {
      ...DEFAULT_LANDING_CONTENT.departmentsSection,
      ...(partial.departmentsSection || {}),
      items: Array.isArray(partial.departmentsSection?.items)
        ? partial.departmentsSection!.items
        : DEFAULT_LANDING_CONTENT.departmentsSection.items,
    },
    facultySection: {
      ...DEFAULT_LANDING_CONTENT.facultySection,
      ...(partial.facultySection || {}),
      items: Array.isArray(partial.facultySection?.items)
        ? partial.facultySection!.items
        : DEFAULT_LANDING_CONTENT.facultySection.items,
    },
    notices: Array.isArray(partial.notices)
      ? partial.notices
      : DEFAULT_LANDING_CONTENT.notices,
    events: Array.isArray(partial.events)
      ? partial.events
      : DEFAULT_LANDING_CONTENT.events,
    contact: {
      ...DEFAULT_LANDING_CONTENT.contact,
      ...(partial.contact || {}),
    },
    reviewsSection: {
      ...DEFAULT_LANDING_CONTENT.reviewsSection,
      ...(partial.reviewsSection || {}),
      items: Array.isArray(partial.reviewsSection?.items)
        ? partial.reviewsSection!.items
        : DEFAULT_LANDING_CONTENT.reviewsSection.items,
    },
    faqSection: {
      ...DEFAULT_LANDING_CONTENT.faqSection,
      ...(partial.faqSection || {}),
      items: Array.isArray(partial.faqSection?.items)
        ? partial.faqSection!.items
        : DEFAULT_LANDING_CONTENT.faqSection.items,
    },
  };
}

function normalizeInstitutionSpelling(rawJson: string): string {
  return rawJson
    .replace(/BHARATIY\s+VIDHYA\s+BHAVAN/g, "BHARTIYA VIDYA BHAVAN")
    .replace(/Bharatiy\s+Vidhya\s+Bhavan/g, "Bhartiya Vidya Bhavan")
    .replace(/BHARATIY/g, "BHARTIYA")
    .replace(/Bharatiy/g, "Bhartiya")
    .replace(/VIDHYA/g, "VIDYA")
    .replace(/Vidhya/g, "Vidya");
}

export async function getLandingContentRecord(): Promise<{
  content: LandingPageContent;
  updatedAt: string | null;
  updatedBy: string | null;
}> {
  try {
    const row = await prisma.siteContent.findUnique({
      where: { key: LANDING_CONTENT_KEY },
    });
    if (!row) {
      return { content: DEFAULT_LANDING_CONTENT, updatedAt: null, updatedBy: null };
    }
    const parsed = JSON.parse(normalizeInstitutionSpelling(row.data));
    return {
      content: mergeLandingContent(parsed),
      updatedAt: row.updatedAt.toISOString(),
      updatedBy: row.updatedBy || null,
    };
  } catch (err) {
    console.warn("Landing content read fallback to defaults:", err);
    return { content: DEFAULT_LANDING_CONTENT, updatedAt: null, updatedBy: null };
  }
}

export async function getLandingContent(): Promise<LandingPageContent> {
  const { content } = await getLandingContentRecord();
  return content;
}

export async function saveLandingContent(
  input: Partial<LandingPageContent>,
  updatedBy?: string
): Promise<LandingPageContent> {
  const merged = mergeLandingContent(input);
  const serialized = JSON.stringify(merged);

  try {
    await prisma.siteContent.upsert({
      where: { key: LANDING_CONTENT_KEY },
      update: { data: serialized, updatedBy: updatedBy || null },
      create: { key: LANDING_CONTENT_KEY, data: serialized, updatedBy: updatedBy || null },
    });
    return merged;
  } catch (err: any) {
    // Auto-create table if deployed to a fresh DB without running prisma db push yet
    const msg = String(err?.message || "");
    if (err?.code === "P2021" || msg.includes("SiteContent") || msg.includes("does not exist")) {
      await prisma.$executeRawUnsafe(
        `CREATE TABLE IF NOT EXISTS "SiteContent" ("key" TEXT PRIMARY KEY, "data" TEXT NOT NULL, "updatedBy" TEXT, "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)`
      );
      await prisma.siteContent.upsert({
        where: { key: LANDING_CONTENT_KEY },
        update: { data: serialized, updatedBy: updatedBy || null },
        create: { key: LANDING_CONTENT_KEY, data: serialized, updatedBy: updatedBy || null },
      });
      return merged;
    }
    throw err;
  }
}
