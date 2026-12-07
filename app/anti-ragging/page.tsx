import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ShieldAlert, Phone, Mail, MapPin, AlertTriangle, FileText, Users, Gavel } from "lucide-react";

export const metadata = {
  title: "Anti-Ragging Cell | Bharatiy Vidhya Bhavan Dakor",
  description: "BVB Dakor's Anti-Ragging policy, committee members, and complaint procedures. Ragging is a punishable offence.",
};

export default function AntiRaggingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar />

      {/* Hero */}
      <section className="pt-28 pb-16 bg-gradient-to-b from-rose-950 via-slate-900 to-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-rose-600/10 blur-[120px] pointer-events-none" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs font-semibold uppercase tracking-wider mb-6">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Mandatory UGC Compliance</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white mb-4">Anti-Ragging Cell</h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Bharatiy Vidhya Bhavan Dakor maintains a zero-tolerance policy against ragging in any form. Ragging is a cognizable offence punishable under UGC Regulations, 2009.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 space-y-8">

        {/* Emergency Helplines */}
        <div className="rounded-2xl bg-rose-600 text-white p-6">
          <div className="flex items-center gap-3 mb-5">
            <AlertTriangle className="w-6 h-6 text-white" />
            <h2 className="text-lg font-bold">Emergency Anti-Ragging Helplines</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "UGC National Helpline", value: "1800-180-5522", icon: Phone },
              { label: "BVB Anti-Ragging Hotline", value: "+91 2699 244455", icon: Phone },
              { label: "Complaint Email", value: "antiragging@bvb-dakor.ac.in", icon: Mail },
            ].map((h) => {
              const Icon = h.icon;
              return (
                <div key={h.label} className="bg-white/10 rounded-xl p-4 flex items-center gap-3">
                  <Icon className="w-5 h-5 text-rose-200 shrink-0" />
                  <div>
                    <p className="text-xs text-rose-200">{h.label}</p>
                    <p className="text-sm font-bold text-white">{h.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* What is Ragging */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-950/40 flex items-center justify-center">
              <FileText className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">What Constitutes Ragging?</h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
            As per UGC Regulations on Curbing the Menace of Ragging in Higher Educational Institutions, 2009, "ragging" includes any act that causes or is likely to cause physical, psychological, or physiological harm or apprehension or shame or embarrassment to a student.
          </p>
          <ul className="space-y-2">
            {[
              "Teasing, embarrassing, or humiliating a student — verbally, written, or online",
              "Forcing any student to perform any act which the student is not willing to do",
              "Any physical assault or threat of physical assault on a student",
              "Sexual harassment or gender-based discrimination of any kind",
              "Forcing students to consume alcohol or narcotics",
              "Destroying or damaging property belonging to a student",
              "Cyber-bullying, trolling, or online harassment targeting students",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                <span className="text-rose-500 mt-0.5 font-bold shrink-0">✗</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Punishment */}
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center">
              <Gavel className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <h2 className="text-base font-bold text-amber-900 dark:text-amber-200">Punishments for Ragging</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              "Cancellation of admission",
              "Suspension from attending classes",
              "Withholding results or degrees",
              "Debarment from exams",
              "Rustication / Expulsion",
              "FIR under IPC & IT Act",
              "Fine up to ₹25,000",
              "Imprisonment as per court order",
            ].map((p) => (
              <div key={p} className="flex items-center gap-2 bg-white/60 dark:bg-slate-900/60 p-3 rounded-xl text-xs text-slate-700 dark:text-slate-300 font-medium">
                <span className="text-amber-600 dark:text-amber-400">⚠</span> {p}
              </div>
            ))}
          </div>
        </div>

        {/* Committee */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/40 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Anti-Ragging Committee</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase font-bold border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2.5 px-3 text-left">Role</th>
                  <th className="py-2.5 px-3 text-left">Name</th>
                  <th className="py-2.5 px-3 text-left">Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {[
                  { role: "Chairperson / Principal", name: "Dr. [Principal Name]", contact: "+91 2699 244455" },
                  { role: "Anti-Ragging Officer", name: "Dr. [Designated Officer]", contact: "antiragging@bvb-dakor.ac.in" },
                  { role: "Student Representative", name: "Student Council President", contact: "Available at Administration" },
                  { role: "Police Nominee", name: "Dakor Police Station", contact: "02699-244100" },
                  { role: "Parent Representative", name: "PTA Nominated Member", contact: "Available at Administration" },
                ].map((m, i) => (
                  <tr key={i} className="text-slate-700 dark:text-slate-300">
                    <td className="py-2.5 px-3 font-semibold">{m.role}</td>
                    <td className="py-2.5 px-3">{m.name}</td>
                    <td className="py-2.5 px-3 text-blue-600 dark:text-blue-400">{m.contact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Contact */}
        <div className="rounded-2xl bg-gradient-to-br from-navy-950 to-slate-900 border border-slate-800 p-6 text-white">
          <h2 className="text-base font-bold text-white mb-4">Report an Incident</h2>
          <p className="text-slate-300 text-sm mb-4">All complaints are treated with strict confidentiality. No complainant shall face any adverse action for reporting in good faith.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-rose-400" />
              <div>
                <p className="text-xs text-slate-400">24x7 Helpline</p>
                <p className="text-sm font-bold">1800-180-5522 (UGC)</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-rose-400" />
              <div>
                <p className="text-xs text-slate-400">Email</p>
                <p className="text-sm font-bold">antiragging@bvb-dakor.ac.in</p>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:col-span-2">
              <MapPin className="w-4 h-4 text-rose-400" />
              <div>
                <p className="text-xs text-slate-400">Office</p>
                <p className="text-sm font-bold">Principal's Office, Bhavan's Campus, Dakor – 388225</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
