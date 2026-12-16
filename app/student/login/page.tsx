"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Eye,
  EyeOff,
  LogIn,
  ArrowLeft,
  Lock,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/ToastProvider";

export default function StudentLoginPage() {
  const router = useRouter();
  const toast = useToast();

  React.useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          const r = data.user.role;
          if (r === "ADMIN") router.push("/admin/dashboard");
          else if (r === "TEACHER") router.push("/teacher/dashboard");
          else if (r === "STUDENT") router.push("/student/dashboard");
        }
      })
      .catch(() => {});
  }, [router]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter both Student Email/Enrollment No. and Password");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          role: "STUDENT",
          rememberMe,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error("Authentication Failed", data.error || "Invalid student credentials.");
        setIsLoading(false);
        return;
      }

      toast.success("Welcome back, Student!", "Opening your Academic Dashboard...");
      setTimeout(() => {
        router.push("/student/dashboard");
        router.refresh();
      }, 800);
    } catch (err) {
      toast.error("Error", "Network connection failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-950/30 via-slate-900 to-slate-950 text-slate-900 dark:text-white flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md mx-auto w-full flex items-center justify-between py-4">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Select Another Role</span>
        </Link>
        <Link href="/" className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
          <img src="/bvb-logo.png" alt="BVB Dakor" className="w-6 h-6 rounded-full bg-white p-0.5 object-contain" />
          <span>BVB Dakor</span>
        </Link>
      </div>

      <div className="max-w-md mx-auto w-full my-auto">
        <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-lg">
              <GraduationCap className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              Student Academic Login
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Access your attendance, marks, assignments, and timetable
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Student Email or Enrollment No."
              type="text"
              placeholder="e.g. student1@college.com or BVB2024-CS01"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                rightIcon={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="focus:outline-none hover:text-slate-200"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-emerald-500 focus:ring-emerald-500/20"
                />
                <span>Remember me</span>
              </label>
            </div>

            <Button
              type="submit"
              variant="secondary"
              size="lg"
              className="w-full justify-center mt-2 bg-emerald-600 hover:bg-emerald-700 text-slate-900 dark:text-white dark:bg-emerald-600 dark:hover:bg-emerald-700"
              isLoading={isLoading}
              leftIcon={<LogIn className="w-4 h-4" />}
            >
              Sign In to Student Portal
            </Button>
          </form>

          <p className="text-center text-xs text-amber-400 font-medium mt-4 uppercase tracking-wider">
            If you forget your password please contact the Admin...
          </p>
        </div>
      </div>

      <div className="max-w-md mx-auto w-full text-center py-4 text-xs text-slate-500">
        <p>Ac {new Date().getFullYear()} BHARTIYA VIDYA BHAVAN DAKOR</p>
      </div>
    </div>
  );
}
