"use client";

import { useState, useEffect } from "react";
import { BookOpen, Upload, Heart, FileText, CheckCircle, Clock } from "lucide-react";

export default function NotesHub() {
  const [notes, setNotes] = useState<any[]>([]);
  const [myNotes, setMyNotes] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStudentId, setCurrentStudentId] = useState("");
  const [showUpload, setShowUpload] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [subjectId, setSubjectId] = useState("");

  const fetchData = async () => {
    try {
      const res = await fetch("/api/student/notes");
      const data = await res.json();
      if (!data.error) {
        setNotes(data.notes || []);
        setMyNotes(data.myNotes || []);
        setSubjects(data.subjects || []);
        setCurrentStudentId(data.currentStudentId || "");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLike = async (id: string) => {
    try {
      await fetch(`/api/student/notes/${id}/like`, { method: "POST" });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/student/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, fileUrl, subjectId })
      });
      if (res.ok) {
        setShowUpload(false);
        setTitle("");
        setDescription("");
        setFileUrl("");
        setSubjectId("");
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <BookOpen className="h-8 w-8 text-blue-600" />
          Notes Hub
        </h1>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          <Upload className="h-4 w-4" />
          Upload Note
        </button>
      </div>

      {showUpload && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-100">Upload a New Note</h2>
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Title</label>
              <input required type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">File URL (e.g. Google Drive Link)</label>
              <input required type="url" value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Subject</label>
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                <option value="">Select a subject (optional)</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.subjectName}</option>)}
              </select>
            </div>
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">Submit Note</button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100">Community Notes</h2>
          <div className="space-y-4">
            {notes.length === 0 ? <p className="text-gray-500">No approved notes available.</p> : notes.map((note) => (
              <div key={note.id} className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <FileText className="h-5 w-5 text-gray-400" />
                    {note.title}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">{note.description}</p>
                  <div className="text-xs text-gray-400 mt-2">
                    By: {note.uploader?.name} {note.subject && `â€¢ Subject: ${note.subject.subjectName}`}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <a href={note.fileUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm font-medium">View File</a>
                  <button onClick={() => handleLike(note.id)} className={`flex items-center gap-1 text-sm ${note.likes.some((l: any) => l.studentId === currentStudentId) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}>
                    <Heart className="h-4 w-4" fill={note.likes.some((l: any) => l.studentId === currentStudentId) ? "currentColor" : "none"} />
                    {note.likes.length}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-gray-100">My Uploads</h2>
          <div className="space-y-4">
            {myNotes.length === 0 ? <p className="text-gray-500">You haven't uploaded any notes.</p> : myNotes.map((note) => (
              <div key={note.id} className="bg-white dark:bg-gray-800 p-5 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{note.title}</h3>
                <div className="flex items-center gap-2 mt-2">
                  {note.status === "APPROVED" ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Clock className="h-4 w-4 text-yellow-500" />}
                  <span className={`text-sm ${note.status === "APPROVED" ? 'text-green-600' : 'text-yellow-600'}`}>
                    {note.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

