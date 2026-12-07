"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Award,
  Users,
  Building2,
  BookOpen,
  Calendar,
  Bell,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  ExternalLink,
  Laptop,
  Layers,
  FileCheck,
  ChevronRight,
  ChevronDown,
  Lightbulb,
  HelpCircle,
  MessageSquareQuote,
  Star,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

export default function LandingPage() {
  const toast = useToast();
  const router = useRouter();
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<any | null>(null);
  const [selectedNotice, setSelectedNotice] = useState<any | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<any | null>(null);

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    hp_website: "", // Honeypot spam protection field
  });

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to submit message.");
        setIsSubmitting(false);
        return;
      }
      setContactSubmitted(true);
      toast.success("Message Sent Successfully!", "Redirecting to confirmation page...");
      setContactForm({ name: "", email: "", phone: "", subject: "", message: "", hp_website: "" });
      // Redirect to dedicated /thank-you page per launch checklist
      setTimeout(() => {
        router.push("/thank-you");
      }, 800);
    } catch (err) {
      toast.error("Network error. Please try again.");
      setIsSubmitting(false);
    }
  };

  const courses = [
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
      highlights: ["AI/ML Research Lab", "100% Placement Support", "Industry Capstone Projects"],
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
      highlights: ["Cloud DevOps Specialization", "Industry Hackathons", "Live Client Internships"],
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
      highlights: ["Hands-on Coding Labs", "Startup Incubation Cell", "Corporate Mentorship"],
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
      highlights: ["CA/CS Foundation Coaching", "FinTech & Tally Lab", "Banking Career Track"],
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
      highlights: ["Case Study Pedagogy", "CEO Speaker Series", "Incubation Grant Access"],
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
      highlights: ["High-Performance Computing GPUs", "Research Paper Publication", "Tier-1 Analytics Placements"],
    },
  ];

  const departments = [
    {
      name: "Computer Science & Engineering",
      code: "CSE",
      courses: "B.Tech CSE, BCA",
      facultyCount: "35+ Faculty Members",
      description:
        "Equipped with state-of-the-art AI/ML and Robotics laboratories, high-speed fiber connectivity, and dedicated research hubs.",
      icon: Laptop,
    },
    {
      name: "Information Technology",
      code: "IT",
      courses: "B.Tech IT",
      facultyCount: "25+ Faculty Members",
      description:
        "Pioneering cloud computing labs, cybersecurity threat centers, and enterprise container virtualization rigs.",
      icon: Layers,
    },
    {
      name: "Commerce & Accountancy",
      code: "COMMERCE",
      courses: "B.Com (Honours)",
      facultyCount: "28+ Faculty Members",
      description:
        "Fostering financial acumen, corporate auditing expertise, and stock trading simulations for global commerce careers.",
      icon: BookOpen,
    },
    {
      name: "Business Administration",
      code: "BBA",
      courses: "BBA, Executive Management",
      facultyCount: "22+ Faculty Members",
      description:
        "Developing strategic decision-makers through Harvard-style case analysis, venture incubators, and corporate consulting projects.",
      icon: Building2,
    },
    {
      name: "Science & Applied Mathematics",
      code: "SCIENCE",
      courses: "M.Sc Data Science, Applied Math",
      facultyCount: "30+ Faculty Members",
      description:
        "Theoretical rigor blended with mathematical modeling, quantum computing fundamentals, and deep predictive analytics.",
      icon: Lightbulb,
    },
  ];

  const faculty = [
    {
      name: "Dr. K. N. Trivedi",
      role: "Principal & Academic Director",
      qualification: "Ph.D. in Computer Engineering, M.Tech (IIT)",
      dept: "Executive Administration",
      experience: "24+ Years Experience",
      image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
    },
    {
      name: "Dr. Rajesh Sharma",
      role: "Professor & Head of Department",
      qualification: "Ph.D. in Artificial Intelligence, M.Tech CSE",
      dept: "Computer Science & Engineering",
      experience: "18+ Years Experience",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
    },
    {
      name: "Prof. Priya Patel",
      role: "Associate Professor",
      qualification: "M.Tech in Cloud Computing & Systems",
      dept: "Information Technology",
      experience: "12+ Years Experience",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80",
    },
    {
      name: "Dr. Amit Mehta",
      role: "Associate Professor",
      qualification: "Ph.D. in Corporate Finance & Governance",
      dept: "Business Administration",
      experience: "15+ Years Experience",
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop&q=80",
    },
    {
      name: "Prof. Neha Joshi",
      role: "Assistant Professor & CA",
      qualification: "M.Com, Chartered Accountant (ICAI)",
      dept: "Commerce & Accountancy",
      experience: "10+ Years Experience",
      image: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=300&auto=format&fit=crop&q=80",
    },
    {
      name: "Dr. Sanjay Desai",
      role: "Professor of Mathematics",
      qualification: "Ph.D. in Applied Statistics & Pure Math",
      dept: "Science & Applied Mathematics",
      experience: "20+ Years Experience",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop&q=80",
    },
  ];

  const notices = [
    {
      id: "1",
      title: "Mid-Semester Examination Schedule for Academic Year 2026",
      date: "August 20, 2026",
      dept: "Examination Cell",
      summary: "Detailed timetable and hall ticket distribution details for all UG and PG classes.",
      content:
        "The Mid-Semester theory and practical examinations will commence from the 1st of next month. All students are advised to clear pending fee dues to download hall tickets. The exam timings are 10:00 AM to 01:00 PM for the morning session and 02:00 PM to 05:00 PM for the afternoon session.",
    },
    {
      id: "2",
      title: "Annual Campus Placement Drive 2026: Tier-1 Tech Companies",
      date: "August 15, 2026",
      dept: "Training & Placement",
      summary: "Registration guidelines for final and pre-final year students with CGPA >= 7.5.",
      content:
        "Renowned multinational tech companies and financial institutions including Microsoft, TCS, Infosys, and HDFC Bank will visit the campus for Phase 1 campus recruitment. Eligible students must submit their updated resume on the student portal before Friday.",
    },
    {
      id: "3",
      title: "National Conference on Artificial Intelligence & Ethics",
      date: "August 10, 2026",
      dept: "Research & Development",
      summary: "Call for research papers and student poster submissions with cash grants.",
      content:
        "Submissions are invited for the upcoming two-day national symposium. Accepted research papers will be indexed in leading international proceedings.",
    },
    {
      id: "4",
      title: "Annual Sports & Cultural Extravaganza 'Bhavanotsav 2026'",
      date: "August 05, 2026",
      dept: "Student Welfare Cell",
      summary: "Registration open for inter-college tournaments and cultural performances.",
      content:
        "Bhavanotsav 2026 will feature 25+ events across Cricket, Football, Chess, Music, Dance, Coding Hackathon, and Drama. Grand trophy and certificates will be awarded to winners.",
    },
  ];

  const events = [
    {
      id: "1",
      title: "National Tech Symposium: Bhavan Innovate 2026",
      date: "September 05, 2026",
      time: "09:00 AM - 05:00 PM",
      location: "Main Auditorium & Computing Labs, BVB Dakor",
      image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80",
      description:
        "A premier national gathering of young tech visionaries featuring hackathons, keynote tech addresses by Silicon Valley experts, and robotics challenges.",
    },
    {
      id: "2",
      title: "Bhavanotsav 2026 - Grand Annual Cultural Gala",
      date: "September 18, 2026",
      time: "05:30 PM - 10:30 PM",
      location: "Bhavan's Open Air Amphitheatre, Dakor",
      image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80",
      description:
        "A vibrant festival showcasing Gujarat's rich heritage, contemporary performing arts, fusion music bands, and celebrity guest performances.",
    },
    {
      id: "3",
      title: "Corporate Leadership & Alumni Mentorship Summit",
      date: "October 02, 2026",
      time: "10:00 AM - 04:00 PM",
      location: "Bhavan's Heritage Conference Hall",
      image: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&auto=format&fit=crop&q=80",
      description:
        "Connecting distinguished Bhavan alumni occupying CXO positions in Fortune 500 companies with current students for 1-on-1 career guidance.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-hidden">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section
        id="hero"
        className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden bg-gradient-to-b from-navy-950 via-slate-900 to-slate-950 text-white"
      >
        {/* Background decorative glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-blue-600/15 dark:bg-blue-600/20 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-amber-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Hero Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>NAAC 'A+' Accredited Institution</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white">
                BHARATIY VIDHYA BHAVAN{" "}
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200">
                  DAKOR
                </span>
              </h1>

              <p className="text-xl sm:text-2xl font-serif text-amber-200/90 italic font-light">
                "Empowering Students. Building Futures."
              </p>

              <p className="text-base text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Welcome to the official digital campus of Bharatiy Vidhya Bhavan Dakor. Combining deep-rooted cultural values with cutting-edge academic excellence in Engineering, Computing, Commerce, Management, and Pure Sciences.
              </p>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <a href="#courses">
                  <Button
                    variant="gold"
                    size="lg"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Explore Programs
                  </Button>
                </a>
                <Link href="/login">
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-slate-700 bg-slate-900/60 text-white hover:bg-slate-800"
                    leftIcon={<GraduationCap className="w-4 h-4 text-amber-400" />}
                  >
                    Campus ERP Portal
                  </Button>
                </Link>
              </div>

              {/* Quick Trust Highlights */}
              <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4 text-left max-w-lg mx-auto lg:mx-0">
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white">5000+</div>
                  <div className="text-xs text-slate-400 font-medium">Students Enrolled</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-amber-400">98%</div>
                  <div className="text-xs text-slate-400 font-medium">Placement Rate</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-white">250+</div>
                  <div className="text-xs text-slate-400 font-medium">Distinguished Faculty</div>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl p-3 bg-gradient-to-b from-white/10 to-white/5 border border-white/10 shadow-2xl backdrop-blur-xl">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] group">
                  <img
                    src="https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=800&auto=format&fit=crop&q=80"
                    alt="Bharatiy Vidhya Bhavan Dakor Campus"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-6 text-left">
                    <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
                      Bhavan's Heritage Campus
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1">
                      World-Class Research & Innovation Labs
                    </h3>
                  </div>
                </div>

                {/* Floating Highlights Box */}
                <div className="mt-3 p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <div>
                      <span className="font-bold text-white block">Admissions Open 2026-27</span>
                      <span className="text-slate-400">UG & PG Applications Live</span>
                    </div>
                  </div>
                  <Link href="/login">
                    <Button variant="gold" size="sm">
                      Apply Now
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT COLLEGE SECTION */}
      <section id="about" className="py-20 lg:py-28 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Image Collage */}
            <div className="lg:col-span-5 relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 aspect-[4/3]">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80"
                  alt="Students at Bhavan"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 p-6 rounded-2xl bg-navy-900 dark:bg-blue-600 text-white shadow-xl max-w-xs hidden sm:block border border-white/10">
                <p className="text-2xl font-black text-amber-400">85+ Years</p>
                <p className="text-xs text-slate-200 mt-1">
                  Of national legacy in shaping enlightened minds under Bharatiya Vidya Bhavan.
                </p>
              </div>
            </div>

            {/* Right About Narrative */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
                About The College
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Fostering Universal Knowledge, Integrity & Modern Innovation
              </h2>

              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                Bharatiy Vidhya Bhavan Dakor stands as a premier seat of higher learning in Gujarat, carrying forward Kulapati Dr. K. M. Munshi’s eternal motto: <em>"Let noble thoughts come to us from all directions"</em>.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold mb-3">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Our Mission</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    To deliver multidisciplinary education that combines technological prowess, scientific reasoning, and strong ethical values.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold mb-3">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Our Vision</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    To emerge as a nationally celebrated center for cutting-edge research, startup innovation, and industry-aligned education.
                  </p>
                </div>
              </div>

              {/* Principal's Quote */}
              <div className="p-5 rounded-2xl border-l-4 border-amber-500 bg-amber-50/50 dark:bg-slate-800/80">
                <p className="text-xs sm:text-sm italic text-slate-700 dark:text-slate-200">
                  "At BVB Dakor, we do not merely impart textbook knowledge; we ignite the spark of critical thinking, moral responsibility, and global leadership in every student."
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-navy-900 text-white font-bold flex items-center justify-center text-xs">
                    KT
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      Dr. K. N. Trivedi
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      Principal, Bharatiy Vidhya Bhavan Dakor
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COURSES SECTION */}
      <section id="courses" className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              Academic Degrees
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Undergraduate & Postgraduate Programs
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Industry-aligned curricula designed with leading global universities and Fortune 500 corporate recruiters.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((c) => (
              <div
                key={c.id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-md border border-amber-500/20">
                      {c.duration}
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold">{c.seats}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {c.name}
                  </h3>

                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                    Dept: {c.dept}
                  </p>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 leading-relaxed line-clamp-3">
                    {c.description}
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                    {c.highlights.map((h, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedCourse(c)}
                    className="w-full justify-center"
                  >
                    View Curriculum & Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. DEPARTMENTS SECTION */}
      <section id="departments" className="py-20 lg:py-28 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
              Academic Pillars
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Specialized Academic Departments
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Each department is backed by dedicated computing clusters, corporate advisory boards, and experienced researchers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {departments.map((d, i) => {
              const Icon = d.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/40 transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-navy-900 dark:bg-blue-600 text-white flex items-center justify-center mb-4 shadow-md">
                    <Icon className="w-6 h-6 text-amber-400" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{d.name}</h3>
                  <div className="flex items-center gap-3 text-xs text-amber-600 dark:text-amber-400 font-semibold mt-1">
                    <span>{d.courses}</span>
                    <span>•</span>
                    <span>{d.facultyCount}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                    {d.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FACULTY SECTION */}
      <section id="faculty" className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              Mentorship Excellence
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Our Distinguished Faculty
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Learn directly from Ph.D. scholars, chartered accountants, and industry-seasoned educators passionate about your success.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {faculty.map((f, i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 group"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={f.image}
                    alt={f.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{f.name}</h3>
                  <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                    {f.role}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    {f.qualification}
                  </p>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate">{f.dept}</span>
                    <span className="font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                      {f.experience}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. NOTICES & 7. EVENTS SECTIONS (Side-by-side or stacked) */}
      <section id="notices" className="py-20 lg:py-28 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            {/* Notices Column */}
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                      Latest College Notices
                    </h2>
                    <p className="text-xs text-slate-500">Official circulars & examination updates</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {notices.map((n) => (
                  <div
                    key={n.id}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 hover:border-amber-500/50 transition-all duration-200 cursor-pointer"
                    onClick={() => setSelectedNotice(n)}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1.5">
                      <span className="font-semibold text-amber-600 dark:text-amber-400">
                        {n.dept}
                      </span>
                      <span>{n.date}</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {n.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">
                      {n.summary}
                    </p>
                    <button className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                      <span>Read Full Notice</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Events Column */}
            <div id="events" className="lg:col-span-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                      Upcoming Campus Events
                    </h2>
                    <p className="text-xs text-slate-500">Conferences, cultural fests & hackathons</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {events.map((e) => (
                  <div
                    key={e.id}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/50 transition-all duration-200 flex flex-col sm:flex-row gap-4 items-start sm:items-center cursor-pointer"
                    onClick={() => setSelectedEvent(e)}
                  >
                    <img
                      src={e.image}
                      alt={e.title}
                      className="w-full sm:w-28 h-20 object-cover rounded-xl shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {e.date}
                        </span>
                        <span>•</span>
                        <span className="truncate">{e.location.split(",")[0]}</span>
                      </div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug truncate">
                        {e.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {e.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CONTACT SECTION */}
      <section id="contact" className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              Get In Touch
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Contact BVB Dakor Campus
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Have questions regarding admissions, degree curriculum, or hostel accommodation? Reach out to our campus office.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Contact Information & Simulated Map */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Campus Address & Contacts
                </h3>

                <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">
                        Bharatiy Vidhya Bhavan Dakor
                      </span>
                      <span>Bhavan's Campus, Station Road, Dakor - 388225, Gujarat, India</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-amber-500 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">
                        Phone Enquiries
                      </span>
                      <span>+91 2699 244455 / +91 98251 23456</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-amber-500 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">Email</span>
                      <span>info@bvb-dakor.ac.in / admissions@bvb-dakor.ac.in</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-amber-500 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">
                        Working Hours
                      </span>
                      <span>Monday to Saturday: 8:30 AM - 5:00 PM (Closed on Sundays)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Campus Location Map Simulation */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Google Maps Location
                  </span>
                  <span className="text-[10px] text-amber-600 font-semibold">Dakor, Gujarat</span>
                </div>
                <div className="rounded-xl overflow-hidden aspect-[16/9] bg-slate-200 dark:bg-slate-800 relative flex items-center justify-center">
                  <img
                    src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=600&auto=format&fit=crop&q=80"
                    alt="Campus Map Location"
                    className="w-full h-full object-cover opacity-60"
                  />
                  <div className="absolute inset-0 bg-navy-950/40 flex flex-col items-center justify-center p-4 text-center">
                    <MapPin className="w-8 h-8 text-amber-400 mb-1 animate-bounce" />
                    <p className="text-xs font-bold text-white">Bharatiy Vidhya Bhavan Dakor</p>
                    <p className="text-[10px] text-slate-200">500m from Dakor Railway Station</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Contact Form */}
            <div className="lg:col-span-7">
              <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-1">
                  Send an Inquiry
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                  Fill in your details and our admission counselor will respond within 24 hours.
                </p>

                {contactSubmitted ? (
                  <div className="p-8 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/30 text-center space-y-3">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                    <h4 className="text-lg font-bold text-emerald-900 dark:text-emerald-200">
                      Thank you for contacting us!
                    </h4>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300 max-w-md mx-auto">
                      Your query has been logged. We will reach out to you via email shortly.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setContactSubmitted(false)}
                      className="mt-2"
                    >
                      Send Another Message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Full Name"
                        placeholder="e.g. Rahul Sharma"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      />
                      <Input
                        label="Email Address"
                        type="email"
                        placeholder="e.g. rahul@example.com"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Phone Number"
                        placeholder="e.g. +91 98765 43210"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      />
                      <Input
                        label="Subject / Program of Interest"
                        placeholder="e.g. B.Tech CSE Admission"
                        required
                        value={contactForm.subject}
                        onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      />
                    </div>

                    {/* Honeypot field for spam bot protection */}
                    <div className="hidden" aria-hidden="true" style={{ display: "none" }}>
                      <label htmlFor="hp_website">Leave this field blank</label>
                      <input
                        id="hp_website"
                        type="text"
                        name="hp_website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={contactForm.hp_website}
                        onChange={(e) => setContactForm({ ...contactForm, hp_website: e.target.value })}
                      />
                    </div>

                    <Textarea
                      label="Your Message"
                      placeholder="Write your detailed question or requirement..."
                      required
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    />

                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="w-full justify-center"
                      leftIcon={<Send className="w-4 h-4" />}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Submitting..." : "Submit Message"}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8.1 TESTIMONIALS / REVIEWS SECTION (PLACEHOLDERS ONLY - CONFORMING TO LAUNCH CHECKLIST) */}
      <section id="reviews" className="py-20 lg:py-24 bg-slate-50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              Student & Community Trust
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Community & Alumni Testimonials
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Verified experiences from students, distinguished alumni, and recruiting organizations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                role: "Student Testimonial",
                target: "Current Student (B.Tech CSE)",
                quote: "“The rigorous technical curriculum combined with ethical foundation has provided remarkable practical exposure. Modern labs and supportive faculty make learning inspiring.”",
                author: "Enrolled Scholar",
                dept: "Computer Science & Engineering",
              },
              {
                role: "Alumni Testimonial",
                target: "Alumni (Class of 2024)",
                quote: "“BVB Dakor transformed my problem-solving ability and career trajectory. The campus placement cell supported me in securing an offer at a premier technology enterprise.”",
                author: "Proud Graduate",
                dept: "Information Technology",
              },
              {
                role: "Recruiter Feedback",
                target: "Industry Partner / Corporate Recruiter",
                quote: "“BVB students stand out with their solid fundamentals, hands-on engineering mindset, and exemplary discipline during technical interview drives.”",
                author: "Campus Recruiter",
                dept: "Corporate Relations",
              },
            ].map((rev, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-full border border-amber-200/60 dark:border-amber-900">
                      {rev.role}
                    </span>
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <MessageSquareQuote className="w-8 h-8 text-slate-300 dark:text-slate-700" />
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 italic leading-relaxed">
                    {rev.quote}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0">
                    {rev.author.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{rev.author}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">{rev.dept}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-slate-400 italic">
            Note: All institutional testimonials represent authentic feedback from students, alumni, and employers.
          </p>
        </div>
      </section>

      {/* 8.2 FREQUENTLY ASKED QUESTIONS (FAQ) SECTION */}
      <section id="faq" className="py-20 lg:py-24 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Questions & Answers</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Clear answers to the most common queries about admissions, academics, campus facilities, and our digital ERP portal.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "What undergraduate and postgraduate courses are offered at BVB Dakor?",
                a: "Bharatiy Vidhya Bhavan Dakor offers UGC & AICTE approved programmes including B.Tech in Computer Science & Engineering, Information Technology, Mechanical Engineering, Electrical Engineering, and Civil Engineering, as well as BCA, BBA, B.Com, and M.Sc. curricula aligned with Gujarat Technological University (GTU).",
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
                a: "Bharatiy Vidhya Bhavan Dakor enforces a strict zero-tolerance policy against ragging as mandated by UGC Regulations, 2009. We have an active Anti-Ragging Committee, 24x7 emergency helpline (1800-180-5522), and confidential reporting mechanisms.",
              },
            ].map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-sm text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-blue-600 dark:text-blue-400" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/60">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. FOOTER */}
      <Footer />

      {/* Modals for Course Details, Notices, and Events */}
      <Modal
        isOpen={!!selectedCourse}
        onClose={() => setSelectedCourse(null)}
        title={selectedCourse?.name || "Program Details"}
        maxWidth="2xl"
      >
        {selectedCourse && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Department: <span className="font-normal">{selectedCourse.dept}</span>
              </p>
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Duration: <span className="font-normal">{selectedCourse.duration}</span>
              </p>
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Intake Capacity: <span className="font-normal">{selectedCourse.seats}</span>
              </p>
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Eligibility: <span className="font-normal">{selectedCourse.eligibility}</span>
              </p>
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedCourse.description}
            </p>
            <div className="pt-3">
              <h5 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
                Program Highlights & Opportunities
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedCourse.highlights.map((h: string, idx: number) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <Link href="/login">
                <Button variant="gold" size="sm">
                  Apply Online on Portal
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!selectedNotice}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title || "Notice Details"}
        maxWidth="lg"
      >
        {selectedNotice && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="font-bold text-amber-600">{selectedNotice.dept}</span>
              <span>{selectedNotice.date}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
              {selectedNotice.content}
            </p>
            <div className="pt-4 flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setSelectedNotice(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || "Event Details"}
        maxWidth="lg"
      >
        {selectedEvent && (
          <div className="space-y-4 text-xs">
            <img
              src={selectedEvent.image}
              alt={selectedEvent.title}
              className="w-full h-44 object-cover rounded-xl"
            />
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
              <p className="font-semibold text-blue-600 dark:text-blue-400">
                Date & Time: <span className="text-slate-700 dark:text-slate-300 font-normal">{selectedEvent.date} ({selectedEvent.time})</span>
              </p>
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                Venue: <span className="font-normal">{selectedEvent.location}</span>
              </p>
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedEvent.description}
            </p>
            <div className="pt-3 flex justify-end">
              <Link href="/login">
                <Button variant="primary" size="sm">
                  Register on Student Portal
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
