import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const attempts = await prisma.attempt.findMany({
    where: { userId: session.userId },
    orderBy: { takenAt: "desc" },
    include: {
      quiz: { select: { title: true } },
    },
  });

  return NextResponse.json(
    attempts.map((a) => ({
      id: a.id,
      quizTitle: a.quiz.title,
      score: a.score,
      maxScore: a.maxScore,
      percentage: a.percentage,
      category: a.category,
      takenAt: a.takenAt.toISOString(),
    })),
  );
}
