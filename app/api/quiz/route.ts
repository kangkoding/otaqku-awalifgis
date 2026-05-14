import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const quiz = await prisma.quiz.findFirst({
    orderBy: { createdAt: "asc" },
    include: {
      questions: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!quiz) {
    return NextResponse.json({ error: "Belum ada quiz" }, { status: 404 });
  }

  // Strip correctAnswer before sending to client
  const safeQuestions = quiz.questions.map((q) => ({
    id: q.id,
    text: q.text,
    options: q.options,
    points: q.points,
    order: q.order,
  }));

  return NextResponse.json({
    quiz: {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
    },
    questions: safeQuestions,
  });
}
