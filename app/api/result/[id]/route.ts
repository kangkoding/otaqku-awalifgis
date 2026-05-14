import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const attempt = await prisma.attempt.findUnique({
    where: { id },
    include: {
      quiz: { select: { id: true, title: true, description: true } },
      user: { select: { id: true, name: true, email: true } },
      answers: {
        include: { question: true },
      },
    },
  });

  if (!attempt) {
    return NextResponse.json(
      { error: "Attempt tidak ditemukan" },
      { status: 404 },
    );
  }

  // Ownership check — user can only see their own attempts.
  if (attempt.userId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Sort answers by question order so they are easy to display.
  const answers = attempt.answers
    .slice()
    .sort((a, b) => a.question.order - b.question.order)
    .map((a) => ({
      questionId: a.questionId,
      questionText: a.question.text,
      questionOrder: a.question.order,
      points: a.question.points,
      selectedAnswer: a.selectedAnswer,
      correctAnswer: a.question.correctAnswer,
      isCorrect: a.isCorrect,
      pointsEarned: a.pointsEarned,
    }));

  return NextResponse.json({
    attempt: {
      id: attempt.id,
      score: attempt.score,
      maxScore: attempt.maxScore,
      percentage: attempt.percentage,
      category: attempt.category,
      takenAt: attempt.takenAt.toISOString(),
      quiz: attempt.quiz,
      user: attempt.user,
    },
    answers,
  });
}
