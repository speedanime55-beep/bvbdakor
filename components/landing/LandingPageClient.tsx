"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Award,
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
  Laptop,
  Layers,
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
import { LandingDepartmentItem, LandingPageContent } from "@/lib/landingContent";

const DEPT_ICONS: Record<LandingDepartmentItem["iconKey"], React.ComponentType<any>> = {
  laptop: Laptop,
  layers: Layers,
  book: BookOpen,
  building: Building2,
  lightbulb: Lightbulb,
  award: Award,
};

export function LandingPageClient({ initialContent }: { initialContent: LandingPageContent }) {
  const toast = useToast();
  const router = useRouter();
  const [content] = useState<LandingPageContent>(initialContent);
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
    hp_website: "",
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
      setTimeout(() => {
        router.push("/thank-you");
      }, 800);
    } catch {
      toast.error("Network error. Please try again.");
      setIsSubmitting(false);
    }
  };

  const {
    hero,
    about,
    coursesSection,
    departmentsSection,
    facultySection,
    notices,
    events,
    contact,
    reviewsSection,
    faqSection,
  } = content;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-hidden">
      <Navbar />

      {/* 1. HERO SECTION */}
      <section
        id="hero"
        className="relative pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden bg-gradient-to-b from-navy-950 via-slate-900 to-slate-950 text-white"
      >
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-blue-600/15 dark:bg-blue-600/20 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-amber-500/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs font-semibold uppercase tracking-wider backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{hero.badge}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white">
                {hero.titleMain}{" "}
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200">
                  {hero.titleHighlight}
                </span>
              </h1>

              <p className="text-xl sm:text-2xl font-serif text-amber-200/90 italic font-light">
                {hero.tagline}
              </p>

              <p className="text-base text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                {hero.description}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <a href="#courses">
                  <Button variant="gold" size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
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

              <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4 text-left max-w-lg mx-auto lg:mx-0">
                {hero.stats.map((st, idx) => (
                  <div key={idx}>
                    <div
                      className={`text-2xl sm:text-3xl font-extrabold ${
                        st.highlight ? "text-amber-400" : "text-white"
                      }`}
                    >
                      {st.value}
                    </div>
                    <div className="text-xs text-slate-400 font-medium">{st.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl p-3 bg-gradient-to-b from-white/10 to-white/5 border border-white/10 shadow-2xl backdrop-blur-xl">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] group">
                  <img
                    src={hero.campusImageUrl}
                    alt={hero.campusHeadline}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-6 text-left">
                    <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">
                      {hero.campusTag}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1">{hero.campusHeadline}</h3>
                  </div>
                </div>

                <div className="mt-3 p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <div>
                      <span className="font-bold text-white block">{hero.admissionsBadge}</span>
                      <span className="text-slate-400">{hero.admissionsSubtext}</span>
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
      <section
        id="about"
        className="py-20 lg:py-28 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-5 relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 aspect-[4/3]">
                <img
                  src={about.imageUrl}
                  alt="Students at Bhavan"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 p-6 rounded-2xl bg-navy-900 dark:bg-blue-600 text-white shadow-xl max-w-xs hidden sm:block border border-white/10">
                <p className="text-2xl font-black text-amber-400">{about.legacyYears}</p>
                <p className="text-xs text-slate-200 mt-1">{about.legacyText}</p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
                {about.badge}
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {about.heading}
              </h2>

              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
                {about.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold mb-3">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    {about.missionTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {about.missionText}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold mb-3">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    {about.visionTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {about.visionText}
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl border-l-4 border-amber-500 bg-amber-50/50 dark:bg-slate-800/80">
                <p className="text-xs sm:text-sm italic text-slate-700 dark:text-slate-200">
                  {about.principalQuote}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-navy-900 text-white font-bold flex items-center justify-center text-xs">
                    {about.principalInitials}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block">
                      {about.principalName}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">
                      {about.principalTitle}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COURSES SECTION */}
      <section
        id="courses"
        className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              {coursesSection.badge}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {coursesSection.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {coursesSection.subheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {coursesSection.items.map((c) => (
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
      <section
        id="departments"
        className="py-20 lg:py-28 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
              {departmentsSection.badge}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {departmentsSection.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {departmentsSection.subheading}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {departmentsSection.items.map((d, i) => {
              const Icon = DEPT_ICONS[d.iconKey] || BookOpen;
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

      {/* 5. FACULTY / TEACHER PROFILES SECTION */}
      <section
        id="faculty"
        className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              {facultySection.badge}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {facultySection.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {facultySection.subheading}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {facultySection.items.map((f, i) => (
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
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{f.qualification}</p>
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

      {/* 6. NOTICES & 7. EVENTS SECTIONS */}
      <section
        id="notices"
        className="py-20 lg:py-28 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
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
                      <span className="font-semibold text-amber-600 dark:text-amber-400">{n.dept}</span>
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
              {contact.badge}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {contact.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {contact.subheading}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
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
                        {contact.institutionName}
                      </span>
                      <span>{contact.address}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-amber-500 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">
                        Phone Enquiries
                      </span>
                      <span>{contact.phone}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-amber-500 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">Email</span>
                      <span>{contact.email}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-amber-500 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white block">
                        Working Hours
                      </span>
                      <span>{contact.hours}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 relative overflow-hidden">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Google Maps Location
                  </span>
                  <span className="text-[10px] text-amber-600 font-semibold">
                    {contact.mapCityLabel}
                  </span>
                </div>
                <div className="rounded-xl overflow-hidden aspect-[16/9] bg-slate-200 dark:bg-slate-800 relative flex items-center justify-center">
                  <img
                    src={contact.mapImageUrl}
                    alt="Campus Map Location"
                    className="w-full h-full object-cover opacity-60"
                  />
                  <div className="absolute inset-0 bg-navy-950/40 flex flex-col items-center justify-center p-4 text-center">
                    <MapPin className="w-8 h-8 text-amber-400 mb-1 animate-bounce" />
                    <p className="text-xs font-bold text-white">{contact.institutionName}</p>
                    <p className="text-[10px] text-slate-200">{contact.mapLandmark}</p>
                  </div>
                </div>
              </div>
            </div>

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
                        onChange={(e) =>
                          setContactForm({ ...contactForm, subject: e.target.value })
                        }
                      />
                    </div>

                    <div className="hidden" aria-hidden="true" style={{ display: "none" }}>
                      <label htmlFor="hp_website">Leave this field blank</label>
                      <input
                        id="hp_website"
                        type="text"
                        name="hp_website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={contactForm.hp_website}
                        onChange={(e) =>
                          setContactForm({ ...contactForm, hp_website: e.target.value })
                        }
                      />
                    </div>

                    <Textarea
                      label="Your Message"
                      placeholder="Write your detailed question or requirement..."
                      required
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, message: e.target.value })
                      }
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

      {/* 8.1 TESTIMONIALS / REVIEWS SECTION */}
      <section
        id="reviews"
        className="py-20 lg:py-24 bg-slate-50 dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider">
              {reviewsSection.badge}
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {reviewsSection.heading}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{reviewsSection.subheading}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviewsSection.items.map((rev, idx) => (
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
      <section
        id="faq"
        className="py-20 lg:py-24 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-3 mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{faqSection.badge}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {faqSection.heading}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{faqSection.subheading}</p>
          </div>

          <div className="space-y-3">
            {faqSection.items.map((faq, idx) => {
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
      <Footer
        contact={contact}
        departmentNames={departmentsSection.items.map((d) => d.name)}
      />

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
                Date & Time:{" "}
                <span className="text-slate-700 dark:text-slate-300 font-normal">
                  {selectedEvent.date} ({selectedEvent.time})
                </span>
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
