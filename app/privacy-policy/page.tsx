import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ShieldCheck, Eye, Lock, Database, Bell, Mail, Phone, MapPin } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | Bharatiy Vidhya Bhavan Dakor",
  description: "Privacy Policy of Bharatiy Vidhya Bhavan Dakor — how we collect, use, and protect your personal information.",
};

const sections = [
  {
    icon: Eye,
    title: "1. Information We Collect",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-950/30",
    border: "border-blue-200 dark:border-blue-900",
    content: [
      {
        sub: "1.1 Personal Information",
        text: "When you register on the BVB Dakor Campus ERP Portal (as a student, teacher, or administrator), we may collect: full name, date of birth, gender, photograph, government-issued ID details (Aadhar/PAN), residential and permanent address, mobile number, email address, and emergency contact details.",
      },
      {
        sub: "1.2 Academic Information",
        text: "We collect academic records including enrollment number, course and department details, semester and examination results, attendance records, assignment submissions, timetable preferences, and study materials accessed.",
      },
      {
        sub: "1.3 Technical Information",
        text: "We automatically collect device information, IP addresses, browser type and version, operating system, login timestamps, session duration, and pages visited within the ERP portal to ensure security and improve service quality.",
      },
    ],
  },
  {
    icon: Database,
    title: "2. How We Use Your Information",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-900",
    content: [
      {
        sub: "2.1 Academic Administration",
        text: "Your information is used to manage admissions, registrations, examinations, attendance tracking, result publishing, certificate issuance, and all other academic processes governed by BVB Dakor's academic calendar.",
      },
      {
        sub: "2.2 Communication",
        text: "We use your contact details to send important institutional notices, examination schedules, event announcements, emergency alerts, and updates related to your academic progress or account.",
      },
      {
        sub: "2.3 Campus Security",
        text: "Campus presence and check-in data is used exclusively for ensuring student safety, managing campus access, and fulfilling duty-of-care obligations under applicable educational regulations.",
      },
      {
        sub: "2.4 Legal Compliance",
        text: "We may use your data to comply with requirements from UGC, AICTE, Gujarat Technological University (GTU), NAAC, NIRF, and other statutory educational and governmental authorities.",
      },
    ],
  },
  {
    icon: Lock,
    title: "3. Data Security & Protection",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-900",
    content: [
      {
        sub: "3.1 Encryption",
        text: "All passwords are encrypted using industry-standard bcrypt hashing. All data transmitted between your browser and our servers is protected via HTTPS/TLS encryption. We do not store plaintext passwords.",
      },
      {
        sub: "3.2 Access Control",
        text: "Data access is strictly role-based. Students can only access their own records. Teachers access class-specific data. Administrators have supervised access with full audit logging. No cross-role data leakage is permitted.",
      },
      {
        sub: "3.3 Data Retention",
        text: "Student academic records are retained for a minimum of 10 years as mandated by UGC guidelines. Administrative records are retained as per applicable laws. Inactive user accounts may be archived after 5 years of inactivity.",
      },
    ],
  },
  {
    icon: Bell,
    title: "4. Cookies & Tracking",
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-50 dark:bg-purple-950/30",
    border: "border-purple-200 dark:border-purple-900",
    content: [
      {
        sub: "4.1 Session Cookies",
        text: "We use secure, HTTP-only session cookies to authenticate your login session and maintain your identity across pages of the ERP portal. These cookies expire automatically when you log out or after 24 hours of inactivity.",
      },
      {
        sub: "4.2 Preference Cookies",
        text: "We store your theme preference (light/dark mode) in browser local storage to improve your user experience on return visits. No personal data is stored in preference cookies.",
      },
      {
        sub: "4.3 No Third-Party Tracking",
        text: "BVB Dakor does not use third-party advertising trackers, analytics services that share data externally, or social media tracking pixels on our ERP portal. The public website may use basic analytics for performance monitoring only.",
      },
    ],
  },
  {
    icon: ShieldCheck,
    title: "5. Sharing of Information",
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    border: "border-rose-200 dark:border-rose-900",
    content: [
      {
        sub: "5.1 No Commercial Sharing",
        text: "BVB Dakor does not sell, rent, or commercially share your personal information with any third party for marketing purposes. Your data is not monetized in any form.",
      },
      {
        sub: "5.2 Regulatory Disclosure",
        text: "We may share data with regulatory bodies (UGC, AICTE, GTU, NAAC, government authorities) as legally required. Such disclosures are made strictly within the bounds of applicable law and educational regulations.",
      },
      {
        sub: "5.3 Emergency Situations",
        text: "In case of a medical emergency or campus safety incident, relevant personal and emergency contact information may be shared with law enforcement, medical personnel, or parents/guardians as necessary.",
      },
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      {/* Hero Banner */}
      <section className="pt-28 pb-16 bg-gradient-to-b from-navy-950 via-slate-900 to-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600/10 blur-[120px] pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-6">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Official Institutional Document</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-4">
            Privacy Policy
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Bharatiy Vidhya Bhavan Dakor is committed to protecting the privacy and security of all members of our campus community.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <span>📅 Effective Date: January 1, 2025</span>
            <span>🔄 Last Updated: November 2026</span>
            <span>🏛️ Governed by Indian IT Act, 2000</span>
          </div>
        </div>
      </section>

      {/* Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 space-y-6">

        {/* Intro Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            This Privacy Policy describes how <strong className="text-slate-900 dark:text-white">Bharatiy Vidhya Bhavan Dakor</strong> ("BVB Dakor", "we", "us", "our"), located at Bhavan's Campus, Station Road, Dakor – 388225, Gujarat, India, collects, uses, processes, and protects personal information through our Campus ERP Portal and institutional website. By using our services, you agree to the practices described in this policy.
          </p>
        </div>

        {/* Sections */}
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <div
              key={section.title}
              className={`rounded-2xl border ${section.border} ${section.bg} overflow-hidden`}
            >
              <div className="p-6 pb-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center shadow-sm`}>
                  <Icon className={`w-5 h-5 ${section.color}`} />
                </div>
                <h2 className={`text-base font-bold ${section.color}`}>{section.title}</h2>
              </div>
              <div className="px-6 pb-6 space-y-4">
                {section.content.map((item) => (
                  <div key={item.sub} className="bg-white/60 dark:bg-slate-900/60 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1.5">{item.sub}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {/* Your Rights */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">6. Your Rights</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { right: "Right to Access", desc: "Request a copy of your personal data held by BVB Dakor." },
              { right: "Right to Rectification", desc: "Request correction of inaccurate or incomplete personal data." },
              { right: "Right to Erasure", desc: "Request deletion of data not required for academic/legal purposes." },
              { right: "Right to Portability", desc: "Receive your academic records in a structured, standard format." },
              { right: "Right to Object", desc: "Object to processing of your data for non-essential purposes." },
              { right: "Right to Withdraw Consent", desc: "Withdraw consent for optional data processing at any time." },
            ].map((r) => (
              <div key={r.right} className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <span className="text-emerald-500 mt-0.5">✓</span>
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">{r.right}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Changes to Policy */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">7. Changes to This Policy</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            BVB Dakor reserves the right to update this Privacy Policy periodically. All registered users will be notified of significant changes via their registered email address and through notices on the ERP portal. Continued use of our services after notification constitutes acceptance of the revised policy. The effective date at the top of this document will always reflect the most recent revision.
          </p>
        </div>

        {/* Contact */}
        <div className="rounded-2xl bg-gradient-to-br from-navy-950 to-slate-900 border border-slate-800 p-6 text-white">
          <h2 className="text-base font-bold text-white mb-4">8. Contact — Data Protection Officer</h2>
          <p className="text-slate-300 text-sm mb-5">
            For any privacy-related concerns, requests to exercise your rights, or questions about this policy, please contact our designated Data Protection Officer:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-300">Email</p>
                <p className="text-sm text-white">info@bvb-dakor.ac.in</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-300">Phone</p>
                <p className="text-sm text-white">+91 2699 244455</p>
              </div>
            </div>
            <div className="flex items-start gap-3 sm:col-span-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-300">Address</p>
                <p className="text-sm text-white">Bhavan's Campus, Station Road, Dakor – 388225, Kheda District, Gujarat, India</p>
              </div>
            </div>
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}
