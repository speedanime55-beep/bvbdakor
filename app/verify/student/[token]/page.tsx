import { prisma } from "@/lib/db";
import { ShieldCheck, XCircle } from "lucide-react";

export default async function VerifyStudentPage(props: { params: Promise<{ token: string }> }) {
  const params = await props.params;
  const checkin = await prisma.campusCheckIn.findUnique({
    where: { id: params.token },
    include: { student: true }
  });

  if (!checkin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
        <div className="text-center space-y-4">
          <XCircle className="w-16 h-16 text-red-500 mx-auto" />
          <h1 className="text-2xl font-bold">Invalid Digital ID</h1>
          <p className="text-slate-400">This pass is invalid or has expired.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
      <div className="bg-slate-900 border border-emerald-500/30 p-8 rounded-2xl max-w-sm w-full text-center space-y-6">
        <ShieldCheck className="w-20 h-20 text-emerald-500 mx-auto" />
        <h1 className="text-2xl font-black text-emerald-400 uppercase tracking-wider">Verified</h1>
        <div>
          <p className="font-bold text-lg">{checkin.student.name}</p>
          <p className="text-slate-400">{checkin.student.enrollmentNumber || checkin.student.email}</p>
        </div>
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
          <p className="text-xs text-slate-500 uppercase font-bold mb-1">Status</p>
          <p className="text-lg font-bold text-white">{checkin.status}</p>
          <p className="text-xs text-slate-500 mt-4">Issued: {new Date(checkin.date).toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
}
