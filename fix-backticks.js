const fs = require('fs');

// Fix study route
let study = fs.readFileSync('app/api/ai/study/route.ts', 'utf8');
study = study.replace(/promptContext \+= .*/g, "promptContext += (msg.role === 'user' ? 'Student' : 'AI') + ': ' + msg.content + '\\n';");
study = study.replace(/const fullPrompt = [^;]+;/s, "const fullPrompt = 'You are an AI Study Buddy for a college student at Bharatiy Vidhya Bhavan Dakor. Be helpful, encouraging, and clear. Explain concepts simply. If they ask for a quiz or summary, provide it.\\n\\n' + promptContext + message;");
fs.writeFileSync('app/api/ai/study/route.ts', study);

// Fix quiz route
let quiz = fs.readFileSync('app/api/ai/quiz/route.ts', 'utf8');
quiz = quiz.replace(/const prompt = [^;]+;/s, "const prompt = 'Generate a multiple choice quiz about ' + subject + ', specifically focusing on ' + topic + '.\\nDifficulty: ' + difficulty + '\\nNumber of questions: ' + questionCount;");
fs.writeFileSync('app/api/ai/quiz/route.ts', quiz);

// Fix checkins page
let check = fs.readFileSync('app/admin/checkins/page.tsx', 'utf8');
check = check.replace(/fetch\(\\\`\/api\/admin\/checkins\\\`/g, 'fetch("/api/admin/checkins"');
check = check.replace(/toast\.success\(\\\`Check-in \\\$\{action\.toLowerCase\(\)\}d\\\`/g, 'toast.success("Check-in " + action.toLowerCase() + "d"');
check = check.replace(/className=\{\\\`px-2.*\\\`\}/g, 'className={"px-2 py-1 rounded-full text-xs font-bold " + (checkin.status === "APPROVED" ? "bg-emerald-900/50 text-emerald-400" : checkin.status === "REJECTED" ? "bg-red-900/50 text-red-400" : "bg-amber-900/50 text-amber-400")}');
fs.writeFileSync('app/admin/checkins/page.tsx', check);

// Fix ai-control page
let ai = fs.readFileSync('app/admin/ai-control/page.tsx', 'utf8');
ai = ai.replace(/className=\{\\\`px-2.*\\\`\}/g, 'className={"px-2 py-1 rounded-full text-xs font-bold " + (log.provider === "gemini" ? "bg-blue-900/50 text-blue-400" : "bg-orange-900/50 text-orange-400")}');
fs.writeFileSync('app/admin/ai-control/page.tsx', ai);

// Fix study buddy page
let sb = fs.readFileSync('app/student/study-buddy/page.tsx', 'utf8');
sb = sb.replace(/className=\{\\\`max-w-\[85%\][^}]+\\\`\}/g, 'className={"max-w-[85%] rounded-2xl p-4 " + (msg.role === "user" ? "bg-indigo-600 text-white rounded-br-none" : "bg-slate-800 border border-slate-700 text-slate-200 rounded-bl-none")}');
fs.writeFileSync('app/student/study-buddy/page.tsx', sb);

console.log('Fixed all backtick issues using string concat');
