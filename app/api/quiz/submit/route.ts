import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { calculateScore, type AnswerInput } from "@/lib/scoring";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body invalid" }, { status: 400 });
  }

  const { quizId, answers } = (body ?? {}) as {
    quizId?: string;
    answers?: AnswerInput[];
  };

  if (!quizId || typeof quizId !== "string") {
    return NextResponse.json({ error: "quizId wajib" }, { status: 400 });
  }
  if (!Array.isArray(answers) || answers.length === 0) {
    return NextResponse.json({ error: "answers wajib diisi" }, { status: 400 });
  }
  for (const a of answers) {
    if (
      !a ||
      typeof a.questionId !== "string" ||
      typeof a.selectedAnswer !== "string"
    ) {
      return NextResponse.json(
        { error: "Format answers tidak valid" },
        { status: 400 },
      );
    }
  }

  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: { questions: true },
  });

  if (!quiz) {
    return NextResponse.json(
      { error: "Quiz tidak ditemukan" },
      { status: 404 },
    );
  }

  const result = calculateScore(
    quiz.questions.map((q) => ({
      id: q.id,
      correctAnswer: q.correctAnswer,
      points: q.points,
    })),
    answers,
  );

  const attempt = await prisma.attempt.create({
    data: {
      userId: session.userId,
      quizId: quiz.id,
      score: result.score,
      maxScore: result.maxScore,
      percentage: result.percentage,
      category: result.category,
      answers: {
        create: result.scoredAnswers.map((a) => ({
          questionId: a.questionId,
          selectedAnswer: a.selectedAnswer,
          isCorrect: a.isCorrect,
          pointsEarned: a.pointsEarned,
        })),
      },
    },
  });

  return NextResponse.json({
    attemptId: attempt.id,
    score: result.score,
    maxScore: result.maxScore,
    percentage: result.percentage,
    category: result.category,
  });
}
