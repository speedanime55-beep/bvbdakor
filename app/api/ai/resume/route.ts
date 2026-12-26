import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";
import { generateStructured } from "@/lib/ai/ai-service";

export async function POST(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const { skills, experience, goals } = await req.json();

    const student = await prisma.student.findUnique({
      where: { userId: session.userId },
      include: { course: true, department: true }
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const prompt = `
You are an expert academic and professional resume builder.
Build a professional resume for a student.
Student Details:
- Name: ${student.name}
- Course: ${student.course.courseName}
- Department: ${student.department.name}
- Skills: ${skills || "Not specified"}
- Experience/Projects: ${experience || "Not specified"}
- Goals: ${goals || "Not specified"}

Return ONLY a JSON object with this exact structure:
{
  "summary": "Professional summary...",
  "experience": [
    { "title": "Role", "company": "Company/Project", "date": "Date range", "description": "Details..." }
  ],
  "skills": ["Skill 1", "Skill 2"],
  "education": [
    { "degree": "${student.course.courseName}", "institution": "University/College", "year": "Present" }
  ]
}`;

    const rawResumeData = await generateStructured(prompt, null, session.userId, "resume_builder");
    const resumeObj =
      rawResumeData && typeof rawResumeData === "object" && !Array.isArray(rawResumeData)
        ? rawResumeData
        : {};
    const resumeData = {
      summary: String(resumeObj.summary ?? "").trim(),
      experience: Array.isArray(resumeObj.experience) ? resumeObj.experience : [],
      skills: Array.isArray(resumeObj.skills) ? resumeObj.skills.map((s: any) => String(s)).filter(Boolean) : [],
      education: Array.isArray(resumeObj.education) ? resumeObj.education : [],
    };

    // Save it to database
    const resume = await prisma.resume.create({
      data: {
        studentId: student.id,
        contentJson: JSON.stringify(resumeData),
      }
    });

    return NextResponse.json({ success: true, resume: resumeData, id: resume.id });
  } catch (err: any) {
    console.error("Resume Generation Error:", err);
    return NextResponse.json({ error: err.message || "Failed to generate resume" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.userId },
    });
    
    if (!student) {
        return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const resumes = await prisma.resume.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, resumes });
  } catch (err: any) {
    console.error("Resume Fetch Error:", err);
    return NextResponse.json({ error: "Failed to fetch resumes" }, { status: 500 });
  }
}
