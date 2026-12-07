"use client";

import { useState, useEffect } from "react";
import { Bot, FileText, Loader2, Sparkles, Briefcase, GraduationCap, Code } from "lucide-react";

interface ResumeData {
  summary: string;
  experience: { title: string; company: string; date: string; description: string }[];
  skills: string[];
  education: { degree: string; institution: string; year: string }[];
}

export default function ResumeBuilderPage() {
  const [skills, setSkills] = useState("");
  const [experience, setExperience] = useState("");
  const [goals, setGoals] = useState("");
  const [loading, setLoading] = useState(false);
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [pastResumes, setPastResumes] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/ai/resume")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setPastResumes(data.resumes);
          if (data.resumes.length > 0) {
            try {
              setResumeData(JSON.parse(data.resumes[0].contentJson));
            } catch (e) { }
          }
        }
      });
  }, []);

  const generateResume = async () => {
    if (!skills && !experience && !goals) return;
    setLoading(true);
    
    try {
      const res = await fetch("/api/ai/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills, experience, goals }),
      });
      const data = await res.json();
      
      if (data.success) {
        setResumeData(data.resume);
        // Add to top of past resumes
        setPastResumes([{ id: data.id, contentJson: JSON.stringify(data.resume) }, ...pastResumes]);
      } else {
        alert(data.error || "Failed to generate resume.");
      }
    } catch (err) {
      alert("Error generating resume.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto dark:text-gray-100">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
          <Bot className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">AI Resume Builder</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Generate professional resumes instantly</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-indigo-500" /> Input Details
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Key Skills</label>
              <textarea 
                className="w-full border dark:border-gray-600 rounded-md p-3 dark:bg-gray-700 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                rows={3}
                placeholder="e.g. JavaScript, React, Python..."
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Experience & Projects</label>
              <textarea 
                className="w-full border dark:border-gray-600 rounded-md p-3 dark:bg-gray-700 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                rows={3}
                placeholder="e.g. Built a library management system..."
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Career Goals</label>
              <textarea 
                className="w-full border dark:border-gray-600 rounded-md p-3 dark:bg-gray-700 bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none"
                rows={2}
                placeholder="e.g. Seeking a backend engineering role..."
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
              />
            </div>

            <button
              onClick={generateResume}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-md font-medium transition-colors flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <FileText className="w-5 h-5 mr-2" />}
              {loading ? "Generating Resume..." : "Generate with AI"}
            </button>
          </div>
        </div>

        <div>
          {resumeData ? (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm sticky top-6">
              <h2 className="text-xl font-bold border-b dark:border-gray-700 pb-3 mb-4">Generated Resume</h2>
              
              <div className="space-y-6">
                <section>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 uppercase text-sm tracking-wider">Summary</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{resumeData.summary}</p>
                </section>

                <section>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center uppercase text-sm tracking-wider">
                    <Briefcase className="w-4 h-4 mr-2" /> Experience
                  </h3>
                  <div className="space-y-3">
                    {resumeData.experience.map((exp, i) => (
                      <div key={i} className="border-l-2 border-gray-200 dark:border-gray-600 pl-4">
                        <div className="flex justify-between items-start">
                          <h4 className="font-medium text-gray-900 dark:text-white">{exp.title}</h4>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{exp.date}</span>
                        </div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{exp.company}</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center uppercase text-sm tracking-wider">
                    <Code className="w-4 h-4 mr-2" /> Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {resumeData.skills.map((skill, i) => (
                      <span key={i} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md text-xs font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center uppercase text-sm tracking-wider">
                    <GraduationCap className="w-4 h-4 mr-2" /> Education
                  </h3>
                  <div className="space-y-3">
                    {resumeData.education.map((edu, i) => (
                      <div key={i}>
                        <div className="flex justify-between items-start">
                          <h4 className="font-medium text-gray-900 dark:text-white">{edu.degree}</h4>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{edu.year}</span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{edu.institution}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 p-8 text-center text-gray-500">
              <FileText className="w-12 h-12 mb-3 opacity-20" />
              <p>Your generated resume will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

