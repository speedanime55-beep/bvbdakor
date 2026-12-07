import { prisma } from "@/lib/db";

export const XP_REWARDS = {
  DAILY_CHECKIN: 10,
  NOTE_APPROVED: 50,
  QUIZ_COMPLETED: 20
};

export async function addXP(studentId: string, amount: number, reason: string, category: string = "GENERAL") {
  try {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    
    if (!student) return;

    const newXP = student.xpPoints + amount;
    const newLevel = Math.floor(Math.sqrt(newXP / 100)) + 1;

    await prisma.$transaction([
      prisma.xPTransaction.create({
        data: { 
          studentId, 
          amount, 
          reason
        }
      }),
      prisma.student.update({
        where: { id: studentId },
        data: {
          xpPoints: newXP,
          xpLevel: newLevel
        }
      })
    ]);

    return { newLevel, newXP };
  } catch (err) {
    console.error("XP Award Error:", err);
  }
}

export const awardXP = addXP;
