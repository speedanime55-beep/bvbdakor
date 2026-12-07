const fs = require('fs');

function fixFile(filePath) {
  let raw = fs.readFileSync(filePath);
  let content = '';
  // detect utf-16
  if (raw.length >= 2 && raw[0] === 0xFF && raw[1] === 0xFE) {
    content = raw.toString('utf16le');
  } else if (raw.length >= 2 && raw[0] === 0xFE && raw[1] === 0xFF) {
    // UTF-16BE (rare on Windows but just in case)
    content = raw.swap16().toString('utf16le');
  } else {
    // Maybe it's UTF-16LE without BOM but has null bytes
    if (raw.includes(0x00)) {
       content = raw.toString('utf16le');
    } else {
       content = raw.toString('utf8');
    }
  }

  // Common syntax fixes:
  
  if (filePath.includes('ai-control') || filePath.includes('checkins')) {
    // If it has unexpected token div, maybe there's a missing return or weird parsing
    // Actually, sometimes powershell inserts weird characters, or we missed something.
    // Let's just rely on the utf-16 to utf-8 conversion which usually fixes the 'Unexpected token div' if Next.js compiler got confused by BOM or encoding.
  }

  if (filePath.includes('quiz/route.ts')) {
    content = content.replace(/const prompt = Generate a multiple choice quiz about , specifically focusing on .\\nDifficulty: \\nNumber of questions: ;/g, 
    "const prompt = \Generate a multiple choice quiz about \, specifically focusing on \.\\nDifficulty: \\\nNumber of questions: \\;");
  }

  if (filePath.includes('study/route.ts')) {
    content = content.replace(/promptContext \+= \$\{msg\.role === 'user' \? 'Student' : 'AI'\}: \\n;/g, 
    "promptContext += \\: \\\n\;");
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Fixed', filePath);
}

const filesToFix = [
  'app/admin/ai-control/page.tsx',
  'app/admin/checkins/page.tsx',
  'app/student/dashboard/page.tsx',
  'app/api/ai/quiz/route.ts',
  'app/api/ai/study/route.ts',
  'app/student/social/page.tsx',
  'app/student/study-buddy/page.tsx',
  'components/layout/Sidebar.tsx',
  'app/root-access/page.tsx',
  'app/root-access/dashboard/page.tsx',
  'app/root-access/layout.tsx',
  'app/root-access/dashboard/layout.tsx',
  'app/api/auth/login/route.ts'
];

filesToFix.forEach(f => {
  if (fs.existsSync(f)) {
    fixFile(f);
  }
});
