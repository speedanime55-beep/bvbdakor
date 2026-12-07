import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FileText, UserCheck, ShieldAlert, BookOpen, Gavel, AlertTriangle, Mail, Phone, MapPin } from "lucide-react";

export const metadata = {
  title: "Terms & Conditions | Bharatiy Vidhya Bhavan Dakor",
  description: "Terms and Conditions for using the Bharatiy Vidhya Bhavan Dakor Campus ERP Portal and institutional website.",
};

const sections = [
  {
    icon: UserCheck,
    title: "1. Eligibility & Account Registration",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-50 dark:bg-blue-950/30",
    border: "border-blue-200 dark:border-blue-900",
    items: [
      "Access to the BVB Dakor Campus ERP Portal is restricted to currently enrolled students, active teaching and non-teaching staff, and authorized administrative personnel of Bharatiy Vidhya Bhavan Dakor.",
      "Each user is issued a single, non-transferable account. Sharing of credentials is strictly prohibited and constitutes a disciplinary offence.",
      "Users must provide accurate and truthful information during registration. Submission of false information may result in immediate account termination and academic/legal action.",
      "Accounts are issued and managed by the College Administration. Students forfeit ERP access upon de-registration, withdrawal, or completion of their programme (after a grace period for record download).",
    ],
  },
  {
    icon: BookOpen,
    title: "2. Acceptable Use Policy",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-900",
    items: [
      "The ERP Portal and institutional website must be used solely for legitimate academic, administrative, and educational purposes as defined by BVB Dakor's institutional mandate.",
      "Users must NOT attempt to access, modify, copy, or delete data belonging to other users, departments, or administrative sections not assigned to them.",
      "Any attempt to bypass authentication, exploit vulnerabilities, perform SQL injection, reverse-engineer system components, or otherwise tamper with system security is a criminal offence under the Indian IT Act, 2000.",
      "Users must not upload, share, or distribute offensive, defamatory, obscene, or illegal content through any feature of the ERP portal, including assignments and notice boards.",
      "Automated scraping, data harvesting, or bot-based access to any part of the portal is strictly prohibited without prior written authorization from the Institution.",
    ],
  },
  {
    icon: FileText,
    title: "3. Academic Integrity",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-900",
    items: [
      "All academic submissions (assignments, lab records, project reports) made through the portal must represent the student's original, independent work unless explicitly marked as group work.",
      "Plagiarism, impersonation, or academic fraud through or facilitated by the ERP portal will be treated under BVB Dakor's Academic Integrity Policy and may result in cancellation of examinations.",
      "Teachers and administrators must ensure that examination papers, internal marks, and confidential academic data are handled responsibly and not disclosed outside authorised workflows.",
      "Attendance records displayed in the portal are generated from verifiable campus presence data. Disputes must be raised within the official period specified in the academic calendar.",
    ],
  },
  {
    icon: ShieldAlert,
    title: "4. Intellectual Property",
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-50 dark:bg-purple-950/30",
    border: "border-purple-200 dark:border-purple-900",
    items: [
      "All content on the BVB Dakor website and ERP portal — including text, graphics, logo, software code, and design — is the exclusive intellectual property of Bharatiy Vidhya Bhavan Dakor.",
      "Study materials, lecture notes, question banks, and academic resources uploaded by faculty remain the intellectual property of BVB Dakor and the respective faculty members. Redistribution or commercial use is prohibited.",
      "The BVB Dakor name, logo, and institutional marks may not be used in any form without explicit written permission from the Principal / Administration.",
      "Users retain ownership of original academic work they submit, but grant BVB Dakor a non-exclusive, perpetual licence to use such work for accreditation, archiving, and institutional assessment purposes.",
    ],
  },
  {
    icon: AlertTriangle,
    title: "5. Disclaimer of Warranties",
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    border: "border-rose-200 dark:border-rose-900",
    items: [
      "The ERP Portal and website are provided 'as is' and 'as available'. BVB Dakor makes no warranty that the services will be uninterrupted, error-free, or completely secure at all times.",
      "While we strive for accuracy, BVB Dakor does not warrant that academic records, timetables, or notifications displayed on the portal are free from typographical or data-entry errors.",
      "Scheduled maintenance may temporarily suspend access to the portal. Users will be notified in advance wherever possible. BVB Dakor is not liable for inconvenience caused by planned or emergency maintenance.",
      "Third-party links on our website (e.g., GTU, UGC, NAAC) are provided for informational convenience. BVB Dakor is not responsible for the content, accuracy, or policies of external websites.",
    ],
  },
  {
    icon: Gavel,
    title: "6. Disciplinary Action & Termination",
    color: "text-slate-600 dark:text-slate-400",
    bg: "bg-slate-100 dark:bg-slate-800/40",
    border: "border-slate-200 dark:border-slate-700",
    items: [
      "Violation of any provision of these Terms may result in immediate suspension or permanent termination of ERP portal access, without prior notice.",
      "Serious breaches — including hacking attempts, data theft, impersonation, or academic fraud — will be escalated to the BVB Dakor Disciplinary Committee and may result in rustication or expulsion.",
      "Cyber offences committed through or against the BVB Dakor portal will be reported to the appropriate law enforcement agencies under the Information Technology Act, 2000 and the Indian Penal Code.",
      "BVB Dakor reserves the right to retain logs and digital evidence of misconduct for use in disciplinary proceedings and legal actions.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      {/* Hero Banner */}
      <section className="pt-28 pb-16 bg-gradient-to-b from-navy-950 via-slate-900 to-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-amber-500/10 blur-[120px] pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-6">
            <Gavel className="w-3.5 h-3.5" />
            <span>Binding Institutional Agreement</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-4">
            Terms & Conditions
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            By accessing or using the BVB Dakor Campus ERP Portal or institutional website, you agree to be bound by these Terms and Conditions.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400">
            <span>📅 Effective Date: January 1, 2025</span>
            <span>🔄 Last Updated: November 2026</span>
            <span>⚖️ Jurisdiction: Gujarat, India</span>
          </div>
        </div>
      </section>

      {/* Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 space-y-6">

        {/* Intro Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            These Terms and Conditions ("Terms") constitute a legally binding agreement between you ("User") and <strong className="text-slate-900 dark:text-white">Bharatiy Vidhya Bhavan Dakor</strong> ("BVB Dakor", "Institution", "we", "us"), governing your access to and use of the Campus ERP Portal, the institutional website at <span className="text-blue-600 dark:text-blue-400">bvb-dakor.ac.in</span>, and all related digital services. If you do not agree to these Terms, please discontinue use immediately.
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
                <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center shadow-sm">
                  <Icon className={`w-5 h-5 ${section.color}`} />
                </div>
                <h2 className={`text-base font-bold ${section.color}`}>{section.title}</h2>
              </div>
              <div className="px-6 pb-6">
                <ul className="space-y-3">
                  {section.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 bg-white/60 dark:bg-slate-900/60 rounded-xl p-3.5">
                      <span className={`mt-0.5 font-bold text-xs shrink-0 ${section.color}`}>{String(i + 1).padStart(2, "0")}.</span>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}

        {/* Governing Law */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">7. Governing Law & Jurisdiction</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
            These Terms are governed by and construed in accordance with the laws of <strong className="text-slate-900 dark:text-white">the Republic of India</strong>, including but not limited to the Information Technology Act, 2000, the Indian Contract Act, 1872, and applicable UGC/AICTE regulations.
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Any disputes arising from or related to these Terms shall be subject to the exclusive jurisdiction of the courts located in <strong className="text-slate-900 dark:text-white">Kheda District, Gujarat, India</strong>. Users agree to submit to this jurisdiction and waive any objections based on inconvenience of forum.
          </p>
        </div>

        {/* Changes */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">8. Amendments to Terms</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            BVB Dakor reserves the right to modify these Terms at any time to reflect changes in law, institutional policy, or service features. Users will be notified of material changes via their registered email or through a prominent notice on the ERP portal. Continued use of the portal after such notice constitutes acceptance of the revised Terms. We recommend reviewing these Terms periodically.
          </p>
        </div>

        {/* Contact */}
        <div className="rounded-2xl bg-gradient-to-br from-navy-950 to-slate-900 border border-slate-800 p-6 text-white">
          <h2 className="text-base font-bold text-white mb-4">9. Contact — Legal & Compliance Office</h2>
          <p className="text-slate-300 text-sm mb-5">
            For questions, clarifications, or formal notices regarding these Terms and Conditions:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-300">Email</p>
                <p className="text-sm text-white">info@bvb-dakor.ac.in</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-300">Phone</p>
                <p className="text-sm text-white">+91 98251 23456</p>
              </div>
            </div>
            <div className="flex items-start gap-3 sm:col-span-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-amber-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-300">Registered Office</p>
                <p className="text-sm text-white">Bhavan's Campus, Station Road, Dakor – 388225, Kheda District, Gujarat, India</p>
              </div>
            </div>
          </div>
        </div>

        {/* Agreement Banner */}
        <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-5 text-center">
          <p className="text-sm text-amber-700 dark:text-amber-300 font-semibold">
            ⚖️ By using the BVB Dakor ERP Portal or website, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions.
          </p>
        </div>

      </main>

      <Footer />
    </div>
  );
}
