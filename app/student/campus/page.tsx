"use client";

import { useState, useEffect } from "react";
import { MapPin, ShieldCheck, User, Building, LogIn, LogOut } from "lucide-react";

export default function CampusCheckIn() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/student/campus-checkin");
      const json = await res.json();
      if (!json.error) setData(json);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCheckIn = async () => {
    try {
      const res = await fetch("/api/student/campus-checkin", { method: "POST" });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!data?.student) return <div className="p-8 text-center text-red-500">Error loading student data</div>;

  const { student, checkIn } = data;
  const isCheckedIn = checkIn && (checkIn.status === "PENDING" || checkIn.status === "APPROVED");
  const isCheckedOut = checkIn && checkIn.status === "CHECKED_OUT";

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-2">
          <MapPin className="h-8 w-8 text-blue-600" />
          Campus Check-In
        </h1>
        <p className="text-gray-500 dark:text-gray-400">Manage your daily campus presence and digital ID</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Digital ID Card */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-800 rounded-2xl shadow-xl overflow-hidden text-white">
          <div className="p-6 border-b border-white/20 flex justify-between items-center">
            <span className="font-bold tracking-wider">SMART CAMPUS ID</span>
            <ShieldCheck className="h-6 w-6 text-blue-200" />
          </div>
          <div className="p-8 flex flex-col items-center">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-4 border-2 border-white">
              {student.profileImage ? (
                <img src={student.profileImage} alt={student.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <User className="h-12 w-12 text-white" />
              )}
            </div>
            <h2 className="text-2xl font-bold mb-1">{student.name}</h2>
            <p className="text-blue-200 mb-4">{student.studentId}</p>
            
            <div className="w-full space-y-3 mt-4 text-sm bg-white/10 p-4 rounded-xl">
              <div className="flex justify-between">
                <span className="text-blue-200 text-xs uppercase">Course</span>
                <span className="font-medium text-right">{student.course?.courseName || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-200 text-xs uppercase">Department</span>
                <span className="font-medium text-right">{student.department?.name || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-200 text-xs uppercase">Sem / Year</span>
                <span className="font-medium text-right">{student.semester} / {student.year}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Check-In Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 text-center space-y-6">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Today's Status</h3>
          
          <div className="py-8">
            {isCheckedOut ? (
              <div className="space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500">
                  <LogOut className="h-8 w-8" />
                </div>
                <h4 className="text-lg font-medium text-gray-500">Checked Out</h4>
                <p className="text-sm text-gray-400">You have checked out for the day.</p>
              </div>
            ) : checkIn ? (
              <div className="space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                  <Building className="h-8 w-8" />
                </div>
                <h4 className="text-lg font-medium text-blue-600 dark:text-blue-400">
                  {checkIn.status === "APPROVED" ? "On Campus (Verified)" : "On Campus (Pending Verification)"}
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Checked in at: {new Date(checkIn.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <button 
                  onClick={handleCheckIn}
                  className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-500 transition shadow-sm w-full font-medium flex items-center justify-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Check Out
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-400">
                  <MapPin className="h-8 w-8" />
                </div>
                <h4 className="text-lg font-medium text-gray-500">Not Checked In</h4>
                <p className="text-sm text-gray-400">You haven't checked in to campus today.</p>
                <button 
                  onClick={handleCheckIn}
                  className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-md w-full font-medium flex items-center justify-center gap-2"
                >
                  <LogIn className="h-5 w-5" />
                  I'm on Campus
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

