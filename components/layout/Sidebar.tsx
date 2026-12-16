"use client";

import React, { useState } from "react";
import { ThemeToggle } from "../ui/ThemeToggle";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BrainCircuit,
  GraduationCap,
  LayoutDashboard,
  Users,
  UserCheck,
  Building2,
  BookOpen,
  BookMarked,
  CalendarCheck,
  Award,
  FileText,
  CreditCard,
  Bell,
  Calendar,
  BarChart3,
  Settings,
  Shield,
  Library,
  LogOut,
  FolderDown,
  Clock,
  User,
  ChevronLeft,
  ChevronRight,
  Menu, Sparkles, Briefcase,
  X,
  Wifi,
} from "lucide-react";
import { useToast } from "../ui/ToastProvider";

interface SidebarProps {
  role: "ADMIN" | "TEACHER" | "STUDENT";
  user: {
    name: string;
    email: string;
    role: string;
    profileImage?: string;
  };
}

export function Sidebar({ role, user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    if (!window.confirm("Are you sure you want to log out?")) return;
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Logged out successfully");
      router.push("/login");
      router.refresh();
    } catch (err) {
      router.push("/login");
    }
  };

  const adminNav = [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Admins", href: "/admin/admins", icon: Users },
    { label: "Teachers", href: "/admin/teachers", icon: Briefcase },
    { label: "Students", href: "/admin/students", icon: GraduationCap },
    { label: "Departments", href: "/admin/departments", icon: BookOpen },
    { label: "Courses", href: "/admin/courses", icon: Library },
    { label: "Subjects", href: "/admin/subjects", icon: FileText },
    { label: "Timetable", href: "/admin/timetable", icon: Clock },
    { label: "AI Control Center", href: "/admin/ai-control", icon: Sparkles },
    { label: "RFID Attendance", href: "/admin/rfid-attendance", icon: Wifi },
    ...(user?.role === "SUPER_ADMIN"
      ? [{ label: "Fee Management", href: "/admin/fees", icon: CreditCard }]
      : []),
    { label: "Notices", href: "/admin/notices", icon: Bell },
    { label: "Events", href: "/admin/events", icon: Calendar },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ];

  const teacherNav = [
    { label: "Dashboard", href: "/teacher/dashboard", icon: LayoutDashboard },
    { label: "RFID Attendance", href: "/teacher/rfid-attendance", icon: Wifi },
    { label: "My Classes & Students", href: "/teacher/classes", icon: Users },
    { label: "Assignments", href: "/teacher/assignments", icon: FileText },
    { label: "Study Materials", href: "/teacher/materials", icon: FolderDown },
    { label: "Results", href: "/teacher/results", icon: Award },
    { label: "Notices", href: "/teacher/notices", icon: Bell },
    { label: "Timetable", href: "/teacher/timetable", icon: Clock },
    { label: "My Profile", href: "/teacher/profile", icon: User },
    { label: "Settings", href: "/teacher/settings", icon: Settings },
  ];
    const studentNav = [
    { label: "Dashboard", href: "/student/dashboard", icon: LayoutDashboard },
    { label: "RFID Attendance", href: "/student/rfid-attendance", icon: Wifi },
    { label: "My Profile", href: "/student/profile", icon: User },
    { label: "Enrolled Subjects", href: "/student/subjects", icon: BookMarked },
    { label: "Class Timetable", href: "/student/timetable", icon: Clock },
    { label: "Assignments", href: "/student/assignments", icon: FileText },
    { label: "AI Study Buddy", href: "/student/study-buddy", icon: Sparkles },
    { label: "Resume Builder", href: "/student/resume", icon: Briefcase },
    { label: "Notes Hub", href: "/student/notes", icon: Library },
    { label: "Social Feed", href: "/student/social", icon: Users },
    { label: "Quiz Arena", href: "/student/quiz", icon: BrainCircuit },
    { label: "Study Materials", href: "/student/materials", icon: FolderDown },
    { label: "My Results", href: "/student/results", icon: Award },
    { label: "Notices", href: "/student/notices", icon: Bell },
    { label: "Events", href: "/student/events", icon: Calendar },
    { label: "Settings", href: "/student/settings", icon: Settings },
  ];

  const currentNav =
    role === "ADMIN" ? adminNav : role === "TEACHER" ? teacherNav : studentNav;

  const roleLabel =
    role === "ADMIN"
      ? "Admin Portal"
      : role === "TEACHER"
      ? "Faculty Portal"
      : "Student Portal";

  return (
    <>
      {/* Mobile Drawer Trigger Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-slate-950 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
            <img src="/bvb-logo.png" alt="Bhartiya Vidya Bhavan" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="font-extrabold text-xs text-white">BVB DAKOR</span>
            <span className="block text-[10px] text-amber-400 font-semibold">{roleLabel}</span>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg border border-slate-700 text-slate-300"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Backdrop for mobile */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 bg-slate-950 text-slate-300 transition-all duration-300 ease-in-out flex flex-col border-r border-slate-900 ${
          collapsed ? "w-20" : "w-64"
        } ${
          mobileOpen ? "translate-x-0 w-72" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Sidebar Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <Link href="/" className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-full bg-white p-0.5 flex items-center justify-center shrink-0 shadow-md overflow-hidden">
              <img src="/bvb-logo.png" alt="Bhartiya Vidya Bhavan" className="w-full h-full object-contain" />
            </div>
            {!collapsed && (
              <div className="truncate">
                <div className="font-extrabold text-xs tracking-tight text-white leading-tight">
                  BVB DAKOR
                </div>
                <div className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider">
                  {roleLabel}
                </div>
              </div>
            )}
          </Link>

          {/* Desktop collapse button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Navigation links list */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {currentNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 group ${
                  isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                } ${collapsed ? "justify-center px-0" : ""}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isActive ? "text-white" : "text-slate-400 group-hover:text-amber-400"
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </div>

        {/* User Card & Logout Footer */}
        <div className="p-3 border-t border-slate-800 shrink-0">
          <div
            className={`flex items-center gap-3 p-2 rounded-xl bg-slate-900 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 font-bold flex items-center justify-center text-xs shrink-0">
              {user?.name?.charAt(0) || "U"}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-white truncate">{user?.name || "User"}</p>
                <p className="text-[10px] text-slate-400 truncate">{user?.email || ""}</p>
              </div>
            )}
            {!collapsed && (<div className="flex items-center gap-1"><ThemeToggle /><button onClick={handleLogout} title="Log Out" className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"><LogOut className="w-4 h-4" /></button></div>)}
          </div>
          {collapsed && (<><ThemeToggle collapsed={true} /><button onClick={handleLogout} title="Log Out" className="w-full mt-2 p-2 flex justify-center text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl"><LogOut className="w-4 h-4" /></button></>)}
        </div>
      </aside>
    </>
  );
}

// Force recompile


