"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  RotateCcw,
  ExternalLink,
  Plus,
  Trash2,
  Sparkles,
  Users,
  BookOpen,
  Building2,
  Bell,
  Calendar,
  MapPin,
  MessageSquareQuote,
  HelpCircle,
  LayoutTemplate,
  Loader2,
  CheckCircle2,
  Upload,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import {
  DEFAULT_LANDING_CONTENT,
  LandingPageContent,
  LandingDepartmentItem,
} from "@/lib/landingContent";

type EditorTab =
  | "faculty"
  | "hero"
  | "about"
  | "courses"
  | "departments"
  | "notices"
  | "events"
  | "reviews"
  | "contact";

const TABS: { id: EditorTab; label: string; icon: React.ComponentType<any> }[] = [
  { id: "faculty", label: "Teacher Profiles", icon: Users },
  { id: "hero", label: "Hero & Stats", icon: LayoutTemplate },
  { id: "about", label: "About & Principal", icon: Sparkles },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "departments", label: "Departments", icon: Building2 },
  { id: "notices", label: "Notices", icon: Bell },
  { id: "events", label: "Events", icon: Calendar },
  { id: "reviews", label: "Reviews & FAQs", icon: HelpCircle },
  { id: "contact", label: "Contact & Footer", icon: MapPin },
];

const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500";
const labelClass = "block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5";

function readImageAsCompressedDataUrl(file: File, maxWidth = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function ImageField({
  label,
  value,
  onChange,
  previewSize = "md",
}: {
  label: string;
  value: string;
  onChange: (nextVal: string) => void;
  previewSize?: "sm" | "md";
}) {
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await readImageAsCompressedDataUrl(file);
      onChange(compressed);
    } finally {
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className={labelClass}>{label}</label>
      <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
        {value && (
          <img
            src={value}
            alt={label}
            className={`${
              previewSize === "sm" ? "w-12 h-12" : "w-20 h-14"
            } rounded-xl object-cover border border-slate-700 bg-slate-950 shrink-0`}
          />
        )}
        <input
          className={`${inputClass} flex-1`}
          placeholder="Paste image URL or upload a photo..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        <label className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition">
          <Upload className="w-3.5 h-3.5 text-amber-400" />
          <span>Upload Photo</span>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
      </div>
    </div>
  );
}

export default function LandingEditorPage() {
  const toast = useToast();
  const [content, setContent] = useState<LandingPageContent>(DEFAULT_LANDING_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [activeTab, setActiveTab] = useState<EditorTab>("faculty");
  const [meta, setMeta] = useState<{ updatedAt: string | null; updatedBy: string | null }>({
    updatedAt: null,
    updatedBy: null,
  });

  useEffect(() => {
    fetch("/api/developer/landing-content")
      .then((res) => res.json())
      .then((data) => {
        if (data.content) setContent(data.content);
        setMeta({ updatedAt: data.updatedAt || null, updatedBy: data.updatedBy || null });
        setLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load landing page content");
        setLoading(false);
      });
  }, [toast]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/developer/landing-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save changes");
      }
      setContent(data.content);
      setMeta({ updatedAt: data.updatedAt, updatedBy: data.updatedBy });
      toast.success("Landing page updated!", "All public homepage changes are now live.");
    } catch (err: any) {
      toast.error("Save failed", err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Reset ALL landing page sections back to institutional defaults?")) return;
    setResetting(true);
    try {
      const res = await fetch("/api/developer/landing-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to reset");
      }
      setContent(data.content);
      setMeta({ updatedAt: data.updatedAt, updatedBy: data.updatedBy });
      toast.success("Defaults restored", "Landing page reset to defaults.");
    } catch (err: any) {
      toast.error("Reset failed", err.message);
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
        <span className="text-sm font-semibold text-slate-300">Loading Landing Page CMS...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Top Sticky CMS Toolbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/devloper/dashboard"
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition"
              title="Back to Devloper Console"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-base sm:text-lg font-black text-white tracking-wide uppercase flex items-center gap-2">
                <span>Landing Page CMS Editor</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                  DEVLOPER ONLY
                </span>
              </h1>
              <p className="text-[11px] text-slate-400">
                {meta.updatedAt
                  ? `Last published ${new Date(meta.updatedAt).toLocaleString()} by ${meta.updatedBy || "Devloper"}`
                  : "Edit any homepage text, image, teacher profile, course, notice, event, or contact detail live"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
              <span>Preview Live Site</span>
            </a>

            <button
              type="button"
              onClick={handleReset}
              disabled={resetting || saving}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-rose-500/40 text-slate-300 hover:text-rose-400 text-xs font-bold inline-flex items-center gap-1.5 transition disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{resetting ? "Resetting..." : "Reset Defaults"}</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-emerald-600/25 transition disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{saving ? "Publishing..." : "Save & Publish Live"}</span>
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-3 flex gap-2 overflow-x-auto no-scrollbar">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition ${
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/25"
                    : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        {/* TAB 1: TEACHER / FACULTY PROFILES */}
        {activeTab === "faculty" && (
          <div className="space-y-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">Faculty Section Header</h2>
                  <p className="text-xs text-slate-400">
                    Controls the title & subtitle above Teacher Profiles on the landing page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setContent((prev) => ({
                      ...prev,
                      facultySection: {
                        ...prev.facultySection,
                        items: [
                          ...prev.facultySection.items,
                          {
                            name: "Prof. New Faculty",
                            role: "Assistant Professor",
                            qualification: "M.Tech / Ph.D.",
                            dept: "Computer Science & Engineering",
                            experience: "5+ Years Experience",
                            image:
                              "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
                          },
                        ],
                      },
                    }))
                  }
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Teacher Profile</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Section Badge</label>
                  <input
                    className={inputClass}
                    value={content.facultySection.badge}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        facultySection: { ...content.facultySection, badge: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>Section Heading</label>
                  <input
                    className={inputClass}
                    value={content.facultySection.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        facultySection: { ...content.facultySection, heading: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="md:col-span-3">
                  <label className={labelClass}>Section Subheading</label>
                  <input
                    className={inputClass}
                    value={content.facultySection.subheading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        facultySection: { ...content.facultySection, subheading: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {content.facultySection.items.map((teacher, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={teacher.image || "https://via.placeholder.com/80"}
                        alt={teacher.name}
                        className="w-12 h-12 rounded-xl object-cover bg-slate-800 border border-slate-700"
                      />
                      <div>
                        <p className="text-sm font-bold text-white">{teacher.name || "Untitled"}</p>
                        <p className="text-[11px] text-amber-400 font-semibold">{teacher.role}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setContent((prev) => ({
                          ...prev,
                          facultySection: {
                            ...prev.facultySection,
                            items: prev.facultySection.items.filter((_, i) => i !== idx),
                          },
                        }))
                      }
                      className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition"
                      title="Remove Teacher Profile"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Full Name</label>
                      <input
                        className={inputClass}
                        value={teacher.name}
                        onChange={(e) => {
                          const items = [...content.facultySection.items];
                          items[idx] = { ...items[idx], name: e.target.value };
                          setContent({ ...content, facultySection: { ...content.facultySection, items } });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Designation / Role</label>
                      <input
                        className={inputClass}
                        value={teacher.role}
                        onChange={(e) => {
                          const items = [...content.facultySection.items];
                          items[idx] = { ...items[idx], role: e.target.value };
                          setContent({ ...content, facultySection: { ...content.facultySection, items } });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Qualification</label>
                      <input
                        className={inputClass}
                        value={teacher.qualification}
                        onChange={(e) => {
                          const items = [...content.facultySection.items];
                          items[idx] = { ...items[idx], qualification: e.target.value };
                          setContent({ ...content, facultySection: { ...content.facultySection, items } });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Department</label>
                      <input
                        className={inputClass}
                        value={teacher.dept}
                        onChange={(e) => {
                          const items = [...content.facultySection.items];
                          items[idx] = { ...items[idx], dept: e.target.value };
                          setContent({ ...content, facultySection: { ...content.facultySection, items } });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Experience</label>
                      <input
                        className={inputClass}
                        value={teacher.experience}
                        onChange={(e) => {
                          const items = [...content.facultySection.items];
                          items[idx] = { ...items[idx], experience: e.target.value };
                          setContent({ ...content, facultySection: { ...content.facultySection, items } });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <ImageField
                        label="Profile Photo (Upload or URL)"
                        previewSize="sm"
                        value={teacher.image}
                        onChange={(val) => {
                          const items = [...content.facultySection.items];
                          items[idx] = { ...items[idx], image: val };
                          setContent({ ...content, facultySection: { ...content.facultySection, items } });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: HERO & STATS */}
        {activeTab === "hero" && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h2 className="text-base font-bold text-white">Hero Banner & Key Highlights</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Top Pill Badge</label>
                <input
                  className={inputClass}
                  value={content.hero.badge}
                  onChange={(e) =>
                    setContent({ ...content, hero: { ...content.hero, badge: e.target.value } })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Tagline Quote</label>
                <input
                  className={inputClass}
                  value={content.hero.tagline}
                  onChange={(e) =>
                    setContent({ ...content, hero: { ...content.hero, tagline: e.target.value } })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Main Title (White)</label>
                <input
                  className={inputClass}
                  value={content.hero.titleMain}
                  onChange={(e) =>
                    setContent({ ...content, hero: { ...content.hero, titleMain: e.target.value } })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Title Highlight (Gold)</label>
                <input
                  className={inputClass}
                  value={content.hero.titleHighlight}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, titleHighlight: e.target.value },
                    })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Hero Intro Description</label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={content.hero.description}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, description: e.target.value },
                    })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <ImageField
                  label="Campus Card Photo (Bhavan's Heritage Campus)"
                  value={content.hero.campusImageUrl}
                  onChange={(val) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, campusImageUrl: val },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Campus Card Tag</label>
                <input
                  className={inputClass}
                  value={content.hero.campusTag}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, campusTag: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Campus Card Headline</label>
                <input
                  className={inputClass}
                  value={content.hero.campusHeadline}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      hero: { ...content.hero, campusHeadline: e.target.value },
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Admissions Title</label>
                  <input
                    className={inputClass}
                    value={content.hero.admissionsBadge}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, admissionsBadge: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Admissions Subtitle</label>
                  <input
                    className={inputClass}
                    value={content.hero.admissionsSubtext}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        hero: { ...content.hero, admissionsSubtext: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Hero Trust Stats (3 Columns)</h3>
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      hero: {
                        ...content.hero,
                        stats: [
                          ...content.hero.stats,
                          { value: "100%", label: "New Metric", highlight: false },
                        ],
                      },
                    })
                  }
                  className="text-xs font-bold text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Stat
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {content.hero.stats.map((st, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-400">STAT #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setContent({
                            ...content,
                            hero: {
                              ...content.hero,
                              stats: content.hero.stats.filter((_, i) => i !== idx),
                            },
                          })
                        }
                        className="text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      className={inputClass}
                      placeholder="Value (e.g. 5000+)"
                      value={st.value}
                      onChange={(e) => {
                        const stats = [...content.hero.stats];
                        stats[idx] = { ...stats[idx], value: e.target.value };
                        setContent({ ...content, hero: { ...content.hero, stats } });
                      }}
                    />
                    <input
                      className={inputClass}
                      placeholder="Label"
                      value={st.label}
                      onChange={(e) => {
                        const stats = [...content.hero.stats];
                        stats[idx] = { ...stats[idx], label: e.target.value };
                        setContent({ ...content, hero: { ...content.hero, stats } });
                      }}
                    />
                    <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(st.highlight)}
                        onChange={(e) => {
                          const stats = [...content.hero.stats];
                          stats[idx] = { ...stats[idx], highlight: e.target.checked };
                          setContent({ ...content, hero: { ...content.hero, stats } });
                        }}
                      />
                      Highlight Gold Text
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ABOUT & PRINCIPAL */}
        {activeTab === "about" && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-base font-bold text-white">About College, Mission, Vision &amp; Principal</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Section Badge</label>
                <input
                  className={inputClass}
                  value={content.about.badge}
                  onChange={(e) =>
                    setContent({ ...content, about: { ...content.about, badge: e.target.value } })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <ImageField
                  label="About Section Photo"
                  value={content.about.imageUrl}
                  onChange={(val) =>
                    setContent({ ...content, about: { ...content.about, imageUrl: val } })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Main Heading</label>
                <input
                  className={inputClass}
                  value={content.about.heading}
                  onChange={(e) =>
                    setContent({ ...content, about: { ...content.about, heading: e.target.value } })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>About Description</label>
                <textarea
                  rows={3}
                  className={inputClass}
                  value={content.about.description}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, description: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Legacy Highlight (e.g. 85+ Years)</label>
                <input
                  className={inputClass}
                  value={content.about.legacyYears}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, legacyYears: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Legacy Subtext</label>
                <input
                  className={inputClass}
                  value={content.about.legacyText}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, legacyText: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Mission Title</label>
                <input
                  className={inputClass}
                  value={content.about.missionTitle}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, missionTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Vision Title</label>
                <input
                  className={inputClass}
                  value={content.about.visionTitle}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, visionTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Mission Text</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={content.about.missionText}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, missionText: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Vision Text</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={content.about.visionText}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, visionText: e.target.value },
                    })
                  }
                />
              </div>
              <div className="md:col-span-2 pt-3 border-t border-slate-800">
                <h3 className="text-sm font-bold text-amber-400 mb-3">Principal&apos;s Message Card</h3>
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Principal&apos;s Quote</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={content.about.principalQuote}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, principalQuote: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Principal Name</label>
                <input
                  className={inputClass}
                  value={content.about.principalName}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      about: { ...content.about, principalName: e.target.value },
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className={labelClass}>Principal Title</label>
                  <input
                    className={inputClass}
                    value={content.about.principalTitle}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        about: { ...content.about, principalTitle: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass}>Initials</label>
                  <input
                    className={inputClass}
                    value={content.about.principalInitials}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        about: { ...content.about, principalInitials: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: COURSES */}
        {activeTab === "courses" && (
          <div className="space-y-5">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-white">Programs &amp; Courses</h2>
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      coursesSection: {
                        ...content.coursesSection,
                        items: [
                          ...content.coursesSection.items,
                          {
                            id: `course-${Date.now()}`,
                            name: "New Program",
                            dept: "Department Name",
                            duration: "3 Years (6 Semesters)",
                            seats: "60 Seats",
                            degree: "Undergraduate Degree",
                            description: "Program overview...",
                            eligibility: "10+2 pass",
                            highlights: ["Industry Mentorship", "Live Projects"],
                          },
                        ],
                      },
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Course
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Section Badge</label>
                  <input
                    className={inputClass}
                    value={content.coursesSection.badge}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        coursesSection: { ...content.coursesSection, badge: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>Heading</label>
                  <input
                    className={inputClass}
                    value={content.coursesSection.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        coursesSection: { ...content.coursesSection, heading: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="md:col-span-3">
                  <label className={labelClass}>Subheading</label>
                  <input
                    className={inputClass}
                    value={content.coursesSection.subheading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        coursesSection: { ...content.coursesSection, subheading: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {content.coursesSection.items.map((course, idx) => (
                <div
                  key={course.id || idx}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2.5">
                    <span className="text-sm font-bold text-white">{course.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setContent({
                          ...content,
                          coursesSection: {
                            ...content.coursesSection,
                            items: content.coursesSection.items.filter((_, i) => i !== idx),
                          },
                        })
                      }
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Course Name</label>
                      <input
                        className={inputClass}
                        value={course.name}
                        onChange={(e) => {
                          const items = [...content.coursesSection.items];
                          items[idx] = { ...items[idx], name: e.target.value };
                          setContent({
                            ...content,
                            coursesSection: { ...content.coursesSection, items },
                          });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Department</label>
                      <input
                        className={inputClass}
                        value={course.dept}
                        onChange={(e) => {
                          const items = [...content.coursesSection.items];
                          items[idx] = { ...items[idx], dept: e.target.value };
                          setContent({
                            ...content,
                            coursesSection: { ...content.coursesSection, items },
                          });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Duration</label>
                      <input
                        className={inputClass}
                        value={course.duration}
                        onChange={(e) => {
                          const items = [...content.coursesSection.items];
                          items[idx] = { ...items[idx], duration: e.target.value };
                          setContent({
                            ...content,
                            coursesSection: { ...content.coursesSection, items },
                          });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Seats</label>
                      <input
                        className={inputClass}
                        value={course.seats}
                        onChange={(e) => {
                          const items = [...content.coursesSection.items];
                          items[idx] = { ...items[idx], seats: e.target.value };
                          setContent({
                            ...content,
                            coursesSection: { ...content.coursesSection, items },
                          });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Eligibility</label>
                      <input
                        className={inputClass}
                        value={course.eligibility}
                        onChange={(e) => {
                          const items = [...content.coursesSection.items];
                          items[idx] = { ...items[idx], eligibility: e.target.value };
                          setContent({
                            ...content,
                            coursesSection: { ...content.coursesSection, items },
                          });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Description</label>
                      <textarea
                        rows={2}
                        className={inputClass}
                        value={course.description}
                        onChange={(e) => {
                          const items = [...content.coursesSection.items];
                          items[idx] = { ...items[idx], description: e.target.value };
                          setContent({
                            ...content,
                            coursesSection: { ...content.coursesSection, items },
                          });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Highlights (Comma Separated)</label>
                      <input
                        className={inputClass}
                        value={course.highlights.join(", ")}
                        onChange={(e) => {
                          const items = [...content.coursesSection.items];
                          items[idx] = {
                            ...items[idx],
                            highlights: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setContent({
                            ...content,
                            coursesSection: { ...content.coursesSection, items },
                          });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: DEPARTMENTS */}
        {activeTab === "departments" && (
          <div className="space-y-5">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-white">Academic Departments Showcase</h2>
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      departmentsSection: {
                        ...content.departmentsSection,
                        items: [
                          ...content.departmentsSection.items,
                          {
                            name: "New Department",
                            code: "DEPT",
                            courses: "UG & PG",
                            facultyCount: "15+ Faculty Members",
                            description: "Department facilities & focus...",
                            iconKey: "book",
                          },
                        ],
                      },
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" /> Add Department
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Section Badge</label>
                  <input
                    className={inputClass}
                    value={content.departmentsSection.badge}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        departmentsSection: {
                          ...content.departmentsSection,
                          badge: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>Heading</label>
                  <input
                    className={inputClass}
                    value={content.departmentsSection.heading}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        departmentsSection: {
                          ...content.departmentsSection,
                          heading: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {content.departmentsSection.items.map((dept, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="text-sm font-bold text-white">{dept.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setContent({
                          ...content,
                          departmentsSection: {
                            ...content.departmentsSection,
                            items: content.departmentsSection.items.filter((_, i) => i !== idx),
                          },
                        })
                      }
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Department Name</label>
                      <input
                        className={inputClass}
                        value={dept.name}
                        onChange={(e) => {
                          const items = [...content.departmentsSection.items];
                          items[idx] = { ...items[idx], name: e.target.value };
                          setContent({
                            ...content,
                            departmentsSection: { ...content.departmentsSection, items },
                          });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Icon</label>
                      <select
                        className={inputClass}
                        value={dept.iconKey}
                        onChange={(e) => {
                          const items = [...content.departmentsSection.items];
                          items[idx] = {
                            ...items[idx],
                            iconKey: e.target.value as LandingDepartmentItem["iconKey"],
                          };
                          setContent({
                            ...content,
                            departmentsSection: { ...content.departmentsSection, items },
                          });
                        }}
                      >
                        <option value="laptop">Laptop (CS/Tech)</option>
                        <option value="layers">Layers (IT/Cloud)</option>
                        <option value="book">Book (Commerce/Arts)</option>
                        <option value="building">Building (Business/Admin)</option>
                        <option value="lightbulb">Lightbulb (Science/Math)</option>
                        <option value="award">Award</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Courses Listed</label>
                      <input
                        className={inputClass}
                        value={dept.courses}
                        onChange={(e) => {
                          const items = [...content.departmentsSection.items];
                          items[idx] = { ...items[idx], courses: e.target.value };
                          setContent({
                            ...content,
                            departmentsSection: { ...content.departmentsSection, items },
                          });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Faculty Count Label</label>
                      <input
                        className={inputClass}
                        value={dept.facultyCount}
                        onChange={(e) => {
                          const items = [...content.departmentsSection.items];
                          items[idx] = { ...items[idx], facultyCount: e.target.value };
                          setContent({
                            ...content,
                            departmentsSection: { ...content.departmentsSection, items },
                          });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Description</label>
                      <textarea
                        rows={2}
                        className={inputClass}
                        value={dept.description}
                        onChange={(e) => {
                          const items = [...content.departmentsSection.items];
                          items[idx] = { ...items[idx], description: e.target.value };
                          setContent({
                            ...content,
                            departmentsSection: { ...content.departmentsSection, items },
                          });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: NOTICES */}
        {activeTab === "notices" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
              <div>
                <h2 className="text-base font-bold text-white">Homepage Notices</h2>
                <p className="text-xs text-slate-400">
                  Displayed under &quot;Latest College Notices&quot; on the public homepage.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    notices: [
                      {
                        id: `notice-${Date.now()}`,
                        title: "New Official Notice",
                        date: "Today",
                        dept: "Administration",
                        summary: "Short summary shown on card...",
                        content: "Full detailed notice text...",
                      },
                      ...content.notices,
                    ],
                  })
                }
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Notice
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {content.notices.map((n, idx) => (
                <div
                  key={n.id || idx}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="text-sm font-bold text-white truncate">{n.title}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setContent({
                          ...content,
                          notices: content.notices.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Notice Title</label>
                      <input
                        className={inputClass}
                        value={n.title}
                        onChange={(e) => {
                          const notices = [...content.notices];
                          notices[idx] = { ...notices[idx], title: e.target.value };
                          setContent({ ...content, notices });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Department / Cell</label>
                      <input
                        className={inputClass}
                        value={n.dept}
                        onChange={(e) => {
                          const notices = [...content.notices];
                          notices[idx] = { ...notices[idx], dept: e.target.value };
                          setContent({ ...content, notices });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Display Date</label>
                      <input
                        className={inputClass}
                        value={n.date}
                        onChange={(e) => {
                          const notices = [...content.notices];
                          notices[idx] = { ...notices[idx], date: e.target.value };
                          setContent({ ...content, notices });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Summary</label>
                      <input
                        className={inputClass}
                        value={n.summary}
                        onChange={(e) => {
                          const notices = [...content.notices];
                          notices[idx] = { ...notices[idx], summary: e.target.value };
                          setContent({ ...content, notices });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Full Content (Modal)</label>
                      <textarea
                        rows={3}
                        className={inputClass}
                        value={n.content}
                        onChange={(e) => {
                          const notices = [...content.notices];
                          notices[idx] = { ...notices[idx], content: e.target.value };
                          setContent({ ...content, notices });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: EVENTS */}
        {activeTab === "events" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
              <div>
                <h2 className="text-base font-bold text-white">Homepage Upcoming Events</h2>
                <p className="text-xs text-slate-400">
                  Displayed under &quot;Upcoming Campus Events&quot; on the public homepage.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setContent({
                    ...content,
                    events: [
                      {
                        id: `event-${Date.now()}`,
                        title: "New Campus Event",
                        date: "Upcoming",
                        time: "10:00 AM - 04:00 PM",
                        location: "Main Auditorium, BVB Dakor",
                        image:
                          "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80",
                        description: "Event details...",
                      },
                      ...content.events,
                    ],
                  })
                }
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Event
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {content.events.map((ev, idx) => (
                <div
                  key={ev.id || idx}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex justify-between items-center gap-3 border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={ev.image}
                        alt={ev.title}
                        className="w-12 h-10 rounded-lg object-cover bg-slate-800 shrink-0"
                      />
                      <span className="text-sm font-bold text-white truncate">{ev.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setContent({
                          ...content,
                          events: content.events.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Event Title</label>
                      <input
                        className={inputClass}
                        value={ev.title}
                        onChange={(e) => {
                          const events = [...content.events];
                          events[idx] = { ...events[idx], title: e.target.value };
                          setContent({ ...content, events });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Date</label>
                      <input
                        className={inputClass}
                        value={ev.date}
                        onChange={(e) => {
                          const events = [...content.events];
                          events[idx] = { ...events[idx], date: e.target.value };
                          setContent({ ...content, events });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Time</label>
                      <input
                        className={inputClass}
                        value={ev.time}
                        onChange={(e) => {
                          const events = [...content.events];
                          events[idx] = { ...events[idx], time: e.target.value };
                          setContent({ ...content, events });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Location / Venue</label>
                      <input
                        className={inputClass}
                        value={ev.location}
                        onChange={(e) => {
                          const events = [...content.events];
                          events[idx] = { ...events[idx], location: e.target.value };
                          setContent({ ...content, events });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <ImageField
                        label="Banner Image"
                        value={ev.image}
                        onChange={(val) => {
                          const events = [...content.events];
                          events[idx] = { ...events[idx], image: val };
                          setContent({ ...content, events });
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Description</label>
                      <textarea
                        rows={2}
                        className={inputClass}
                        value={ev.description}
                        onChange={(e) => {
                          const events = [...content.events];
                          events[idx] = { ...events[idx], description: e.target.value };
                          setContent({ ...content, events });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: TESTIMONIALS & FAQS */}
        {activeTab === "reviews" && (
          <div className="space-y-6">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <MessageSquareQuote className="w-4 h-4 text-amber-400" />
                  <span>Community Testimonials</span>
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      reviewsSection: {
                        ...content.reviewsSection,
                        items: [
                          ...content.reviewsSection.items,
                          {
                            role: "Student Testimonial",
                            target: "Student",
                            quote: '"Great campus experience!"',
                            author: "Student Name",
                            dept: "Department",
                          },
                        ],
                      },
                    })
                  }
                  className="text-xs font-bold text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Testimonial
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {content.reviewsSection.items.map((rev, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-amber-400">REVIEW #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setContent({
                            ...content,
                            reviewsSection: {
                              ...content.reviewsSection,
                              items: content.reviewsSection.items.filter((_, i) => i !== idx),
                            },
                          })
                        }
                        className="text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      className={inputClass}
                      placeholder="Badge Role"
                      value={rev.role}
                      onChange={(e) => {
                        const items = [...content.reviewsSection.items];
                        items[idx] = { ...items[idx], role: e.target.value };
                        setContent({
                          ...content,
                          reviewsSection: { ...content.reviewsSection, items },
                        });
                      }}
                    />
                    <input
                      className={inputClass}
                      placeholder="Author"
                      value={rev.author}
                      onChange={(e) => {
                        const items = [...content.reviewsSection.items];
                        items[idx] = { ...items[idx], author: e.target.value };
                        setContent({
                          ...content,
                          reviewsSection: { ...content.reviewsSection, items },
                        });
                      }}
                    />
                    <input
                      className={inputClass}
                      placeholder="Department"
                      value={rev.dept}
                      onChange={(e) => {
                        const items = [...content.reviewsSection.items];
                        items[idx] = { ...items[idx], dept: e.target.value };
                        setContent({
                          ...content,
                          reviewsSection: { ...content.reviewsSection, items },
                        });
                      }}
                    />
                    <textarea
                      rows={3}
                      className={inputClass}
                      placeholder="Quote"
                      value={rev.quote}
                      onChange={(e) => {
                        const items = [...content.reviewsSection.items];
                        items[idx] = { ...items[idx], quote: e.target.value };
                        setContent({
                          ...content,
                          reviewsSection: { ...content.reviewsSection, items },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-blue-400" />
                  <span>Frequently Asked Questions (FAQs)</span>
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setContent({
                      ...content,
                      faqSection: {
                        ...content.faqSection,
                        items: [
                          ...content.faqSection.items,
                          { q: "New question?", a: "Detailed answer..." },
                        ],
                      },
                    })
                  }
                  className="text-xs font-bold text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add FAQ
                </button>
              </div>
              <div className="space-y-3">
                {content.faqSection.items.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5"
                  >
                    <div className="flex justify-between items-center gap-3">
                      <input
                        className={inputClass}
                        placeholder="Question"
                        value={faq.q}
                        onChange={(e) => {
                          const items = [...content.faqSection.items];
                          items[idx] = { ...items[idx], q: e.target.value };
                          setContent({ ...content, faqSection: { ...content.faqSection, items } });
                        }}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setContent({
                            ...content,
                            faqSection: {
                              ...content.faqSection,
                              items: content.faqSection.items.filter((_, i) => i !== idx),
                            },
                          })
                        }
                        className="p-2 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      className={inputClass}
                      placeholder="Answer"
                      value={faq.a}
                      onChange={(e) => {
                        const items = [...content.faqSection.items];
                        items[idx] = { ...items[idx], a: e.target.value };
                        setContent({ ...content, faqSection: { ...content.faqSection, items } });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 9: CONTACT & FOOTER */}
        {activeTab === "contact" && (
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-5">
            <h2 className="text-base font-bold text-white">Campus Contact Info, Map &amp; Footer</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Institution Name</label>
                <input
                  className={inputClass}
                  value={content.contact.institutionName}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contact: { ...content.contact, institutionName: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Accreditation Text (Footer)</label>
                <input
                  className={inputClass}
                  value={content.contact.accreditationText}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contact: { ...content.contact, accreditationText: e.target.value },
                    })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Campus Address</label>
                <input
                  className={inputClass}
                  value={content.contact.address}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contact: { ...content.contact, address: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Phone Numbers</label>
                <input
                  className={inputClass}
                  value={content.contact.phone}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contact: { ...content.contact, phone: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Email Addresses</label>
                <input
                  className={inputClass}
                  value={content.contact.email}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contact: { ...content.contact, email: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Working Hours</label>
                <input
                  className={inputClass}
                  value={content.contact.hours}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contact: { ...content.contact, hours: e.target.value },
                    })
                  }
                />
              </div>
              <div className="md:col-span-2">
                <ImageField
                  label="Campus Map Location Background Photo"
                  value={content.contact.mapImageUrl}
                  onChange={(val) =>
                    setContent({
                      ...content,
                      contact: { ...content.contact, mapImageUrl: val },
                    })
                  }
                />
              </div>
              <div>
                <label className={labelClass}>Map City Label &amp; Landmark</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    className={inputClass}
                    value={content.contact.mapCityLabel}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        contact: { ...content.contact, mapCityLabel: e.target.value },
                      })
                    }
                  />
                  <input
                    className={inputClass}
                    value={content.contact.mapLandmark}
                    onChange={(e) =>
                      setContent({
                        ...content,
                        contact: { ...content.contact, mapLandmark: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Footer About Description</label>
                <textarea
                  rows={2}
                  className={inputClass}
                  value={content.contact.footerDescription}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      contact: { ...content.contact, footerDescription: e.target.value },
                    })
                  }
                />
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Click &quot;Save &amp; Publish Live&quot; at the top right to apply edits immediately.</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
