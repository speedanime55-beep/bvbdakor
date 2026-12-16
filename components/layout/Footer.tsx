import React from "react";
import Link from "next/link";
import {
  GraduationCap,
  MapPin,
  Phone,
  Mail,
  Clock,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Youtube,
  ShieldCheck,
  Award,
} from "lucide-react";

import { LandingPageContent } from "@/lib/landingContent";

interface FooterProps {
  contact?: Partial<LandingPageContent["contact"]>;
  departmentNames?: string[];
}

export function Footer({ contact, departmentNames }: FooterProps = {}) {
  const brandTitle = contact?.institutionName || "BHARTIYA VIDYA BHAVAN";
  const footerDesc =
    contact?.footerDescription ||
    "Bhartiya Vidya Bhavan Dakor is committed to academic excellence, ethical values, and holistic human development, nurturing future leaders and innovators.";
  const accreditation =
    contact?.accreditationText || "NAAC 'A+' Grade Accredited Institution";
  const address =
    contact?.address || "Bhavan's Campus, Station Road, Dakor - 388225, Gujarat, India";
  const phone = contact?.phone || "+91 2699 244455 / +91 98251 23456";
  const email = contact?.email?.split("/")[0]?.trim() || "info@bvb-dakor.ac.in";
  const hours = contact?.hours || "Mon - Sat: 8:30 AM - 5:00 PM";
  const deptList =
    departmentNames && departmentNames.length > 0
      ? departmentNames
      : [
          "Computer Science & Engineering",
          "Information Technology",
          "Commerce & Accountancy",
          "Business Administration (BBA)",
          "Science & Applied Mathematics",
          "Training, Research & Placement Cell",
        ];

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-900 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Col 1: Brand & Accreditation */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-white p-0.5 flex items-center justify-center shadow-md shrink-0 overflow-hidden">
                <img src="/bvb-logo.png" alt="Bhartiya Vidya Bhavan" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-white tracking-tight leading-tight uppercase">
                  {brandTitle}
                </div>
                <div className="text-[10px] font-semibold text-amber-400 uppercase tracking-widest">
                  Dakor Campus
                </div>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {footerDesc}
            </p>
            <div className="flex items-center gap-2 text-xs text-amber-400/90 font-medium pt-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>{accreditation}</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#about" className="hover:text-amber-400 transition-colors">
                  About the College
                </a>
              </li>
              <li>
                <a href="#courses" className="hover:text-amber-400 transition-colors">
                  Academic Programs & Degrees
                </a>
              </li>
              <li>
                <a href="#departments" className="hover:text-amber-400 transition-colors">
                  Academic Departments
                </a>
              </li>
              <li>
                <a href="#faculty" className="hover:text-amber-400 transition-colors">
                  Distinguished Faculty
                </a>
              </li>
              <li>
                <a href="#notices" className="hover:text-amber-400 transition-colors">
                  Notices & Circulars
                </a>
              </li>
              <li>
                <a href="#events" className="hover:text-amber-400 transition-colors">
                  Campus Events & Seminars
                </a>
              </li>
              <li>
                <Link href="/login" className="text-amber-400 hover:underline">
                  ERP Role Login Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Academic Departments */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Departments
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              {deptList.map((deptName, idx) => (
                <li key={idx}>{deptName}</li>
              ))}
            </ul>
          </div>

          {/* Col 4: Contact & Location */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Campus Info
            </h4>
            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{email}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{hours}</span>
              </div>
            </div>

            {/* Social icons */}
            <div className="flex items-center gap-3 pt-3">
              <a href="#" className="p-2 rounded-lg bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex flex-col sm:flex-row items-center justify-between w-full gap-4">
            <p>© {new Date().getFullYear()} BHARTIYA VIDYA BHAVAN DAKOR. All Rights Reserved.</p>
            <div className="flex items-center gap-6">
              <a href="/privacy-policy" className="hover:text-slate-400 transition-colors">Privacy Policy</a>
              <a href="/terms" className="hover:text-slate-400 transition-colors">Terms of Service</a>
              <a href="/anti-ragging" className="hover:text-slate-400 transition-colors">Anti-Ragging Cell</a>
              <a href="/nirf" className="hover:text-slate-400 transition-colors">NIRF Disclosures</a>
            </div>
          </div>
          
          <div className="mt-2 px-4 py-2 bg-slate-900/50 rounded-full border border-slate-800 hover:border-emerald-500/40 transition-colors">
            <Link href="/devloper" className="text-slate-400 text-[10px] sm:text-xs font-semibold tracking-widest uppercase hover:text-white transition-colors">
              Website Builders : <span className="text-amber-400">DESIGNER: BARAIYA SAGAR, BHAVIK TADPADA</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
