import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FileText, Download, Award, Building, BarChart2 } from "lucide-react";

export const metadata = {
  title: "NIRF Disclosures | Bharatiy Vidhya Bhavan Dakor",
  description: "National Institutional Ranking Framework (NIRF) data and statutory disclosures for Bharatiy Vidhya Bhavan Dakor.",
};

const nirfReports = [
  { year: "2026", title: "NIRF Full Institutional Disclosure Report 2026", size: "2.4 MB", date: "Jan 2026" },
  { year: "2025", title: "NIRF Overall & College Ranking Data 2025", size: "1.9 MB", date: "Jan 2025" },
  { year: "2024", title: "NIRF Institutional Data Verification 2024", size: "1.7 MB", date: "Jan 2024" },
];

export default function NirfPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <section className="pt-28 pb-16 bg-gradient-to-b from-navy-950 via-slate-900 to-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-blue-600/10 blur-[120px] pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-6">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Statutory Accreditation & Ranking</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-4">
            NIRF Disclosures
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            National Institutional Ranking Framework (Ministry of Education, Government of India) annual submissions and mandatory public documentation.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <Building className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Public Disclosure Statement</h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            In compliance with directives issued by the Ministry of Education (MoE), Government of India, Bharatiy Vidhya Bhavan Dakor submits comprehensive institutional data covering Teaching, Learning & Resources (TLR), Research and Professional Practice (RPC), Graduation Outcomes (GO), Outreach and Inclusivity (OI), and Peer Perception (PR).
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-amber-500" />
            <span>Download Annual NIRF Reports</span>
          </h3>
          <div className="grid gap-3">
            {nirfReports.map((report) => (
              <div
                key={report.year}
                className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{report.title}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Published {report.date} • PDF format ({report.size})</p>
                  </div>
                </div>
                <a
                  href="mailto:info@bvb-dakor.ac.in?subject=NIRF%20Report%20Request"
                  title="Request public NIRF copy"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Request Copy</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
