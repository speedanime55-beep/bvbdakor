"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Sun,
  Moon,
  Menu,
  X,
  LogIn,
  Shield,
  BookOpen,
  UserCheck,
  Phone,
  Calendar,
  Bell,
  Users,
  Building2,
  ChevronRight,
  User,
  LogOut
} from "lucide-react";
import { Button } from "../ui/Button";
import { useToast } from "../ui/ToastProvider";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [sessionUser, setSessionUser] = useState<any>(null);

  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const isDarkMode = document.documentElement.classList.contains("dark");
    setIsDark(isDarkMode);

    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setSessionUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setSessionUser(null);
      setShowUserMenu(false);
      toast.success("Logged out successfully");
      router.refresh();
    } catch (err) {
      // Ignore
    }
  };

  const navLinks = [
    { label: "Home", href: "/#hero" },
    { label: "About", href: "/#about" },
    { label: "Courses", href: "/#courses" },
    { label: "Departments", href: "/#departments" },
    { label: "Faculty", href: "/#faculty" },
    { label: "Library", href: "/library" },
    { label: "Notices", href: "/#notices" },
    { label: "Events", href: "/#events" },
    { label: "Contact", href: "/#contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-white/90 dark:bg-slate-950/90 backdrop-blur-md shadow-md py-3 border-b border-slate-200/80 dark:border-slate-800"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-navy-950 via-navy-900 to-navy-800 dark:from-blue-600 dark:to-indigo-600 flex items-center justify-center text-amber-400 shadow-md group-hover:scale-105 transition-transform duration-200 shrink-0">
            <GraduationCap className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div>
            <div className={`font-extrabold text-sm sm:text-base tracking-tight leading-tight ${isScrolled ? "text-slate-900 dark:text-white" : "text-white"}`}>
              BHARATIY VIDHYA BHAVAN
            </div>
            <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
              Dakor Campus
            </div>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className={`px-3 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-lg transition-colors ${
                isScrolled 
                  ? "text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/60" 
                  : "text-white hover:text-amber-300 hover:bg-white/10"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={toggleDarkMode}
            aria-label="Toggle theme"
            className={`p-2 rounded-xl border transition-colors ${
              isScrolled
                ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                : "border-white/20 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {!sessionUser ? (
            <>
              {/* Admin Login Button */}
              <Link href="/admin/login">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Shield className="w-3.5 h-3.5 text-blue-500" />}
                  className={`hidden sm:inline-flex ${isScrolled ? "border-blue-500/30 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40" : "border-white/20 text-white hover:bg-white/10"}`}
                >
                  Admin Login
                </Button>
              </Link>

              {/* General Role Portal Login Button */}
              <Link href="/login">
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<LogIn className="w-4 h-4" />}
                  className="hidden sm:inline-flex"
                >
                  Portal Login
                </Button>
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className={`flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border transition-colors ${
                  isScrolled
                    ? "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                    : "border-white/20 hover:bg-white/10"
                }`}
              >
                <div className="w-7 h-7 rounded-lg bg-navy-900 dark:bg-blue-600 text-white font-bold flex items-center justify-center text-xs border border-white/10">
                  {sessionUser.name.charAt(0)}
                </div>
                <div className="hidden sm:block text-left">
                  <p className={`text-xs font-bold leading-tight ${
                    isScrolled ? "text-slate-900 dark:text-white" : "text-white"
                  }`}>
                    {sessionUser.name}
                  </p>
                  <span className={`text-[10px] font-medium capitalize ${
                    isScrolled ? "text-amber-600 dark:text-amber-400" : "text-amber-400"
                  }`}>
                    {sessionUser.role.toLowerCase()}
                  </span>
                </div>
              </button>
  
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {sessionUser.name}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">{sessionUser.email}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      href={
                        sessionUser.role === "SUPER_ADMIN"
                          ? "/developer/dashboard"
                          : sessionUser.role === "ADMIN"
                          ? "/admin/dashboard"
                          : sessionUser.role === "TEACHER"
                          ? "/teacher/dashboard"
                          : "/student/dashboard"
                      }
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>My Dashboard</span>
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mobile hamburger menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
            className={`lg:hidden p-2 rounded-xl border transition-colors ${
              isScrolled
                ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                : "border-white/20 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[65px] bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 shadow-2xl p-6 animate-in slide-in-from-top-4 duration-200 max-h-[85vh] overflow-y-auto">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors"
              >
                <span>{link.label}</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </a>
            ))}
            
            <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2.5">
              {!sessionUser ? (
                <>
                  <Link href="/admin/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      variant="outline"
                      className="w-full justify-center border-blue-500/40 text-blue-600 dark:text-blue-400"
                      leftIcon={<Shield className="w-4 h-4" />}
                    >
                      Admin Portal Login
                    </Button>
                  </Link>
                  <Link href="/teacher/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      variant="gold"
                      className="w-full justify-center"
                      leftIcon={<UserCheck className="w-4 h-4" />}
                    >
                      Faculty / Teacher Login
                    </Button>
                  </Link>
                  <Link href="/student/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button
                      variant="primary"
                      className="w-full justify-center"
                      leftIcon={<GraduationCap className="w-4 h-4" />}
                    >
                      Student Portal Login
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link 
                    href={
                      sessionUser.role === "SUPER_ADMIN"
                        ? "/developer/dashboard"
                        : sessionUser.role === "ADMIN"
                        ? "/admin/dashboard"
                        : sessionUser.role === "TEACHER"
                        ? "/teacher/dashboard"
                        : "/student/dashboard"
                    }
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button
                      variant="primary"
                      className="w-full justify-center"
                      leftIcon={<User className="w-4 h-4" />}
                    >
                      My Dashboard
                    </Button>
                  </Link>
                  <button onClick={handleLogout} className="w-full">
                    <Button
                      variant="outline"
                      className="w-full justify-center text-rose-600 border-rose-500/30"
                      leftIcon={<LogOut className="w-4 h-4" />}
                    >
                      Log Out
                    </Button>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}