"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Terminal, KeyRound, Loader2, Code2, ShieldCheck, Cpu, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function DeveloperLoginPage() {
  const [email, setEmail] = useState("devloper@bvb.edu.in");
  const [password, setPassword] = useState("DEVELOPER123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role: "SUPER_ADMIN" }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed");

      router.push("/developer/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col justify-center items-center p-4 font-mono selection:bg-emerald-500/30">
      <div className="max-w-md w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-500" />

        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500/20 to-cyan-500/20 rounded-2xl flex items-center justify-center mb-4 border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
            <Code2 className="w-8 h-8 text-emerald-400" />
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-widest mb-2">
            System Operations & DevOps
          </span>
          <h1 className="text-2xl font-black text-white tracking-wider">DEVLOPER CONSOLE</h1>
          <p className="text-slate-400 text-xs mt-1.5">
            Engineered by <strong className="text-amber-400">Baraiya Sagar & Bhavik Tadpada</strong>
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-rose-950/50 border border-rose-900 text-rose-300 text-xs rounded-xl text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span>Devloper Identifier / Email</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition text-sm font-mono placeholder-slate-600"
              placeholder="devloper@bvb.edu.in"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
              <span>Master Devloper Key</span>
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition text-sm font-mono placeholder-slate-600"
                placeholder="••••••••••••"
                required
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
            <p className="text-slate-300 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Active Working Credentials:</span>
            </p>
            <div className="flex justify-between font-mono text-[10px] text-emerald-400">
              <span>Email: devloper@bvb.edu.in</span>
              <span>Pass: DEVELOPER123</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold py-3.5 px-4 rounded-xl transition shadow-lg shadow-emerald-900/30 flex justify-center items-center gap-2 uppercase tracking-widest text-xs disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Access Devloper Console</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
          <Link href="/" className="hover:text-slate-300 transition-colors">
            ← Back to Campus Portal
          </Link>
          <span className="flex items-center gap-1.5 text-slate-400">
            <Cpu className="w-3 h-3 text-cyan-400" />
            <span>Root Authority</span>
          </span>
        </div>
      </div>
    </div>
  );
}
