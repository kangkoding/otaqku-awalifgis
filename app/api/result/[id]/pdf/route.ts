import { NextResponse } from "next/server";
import puppeteer from "puppeteer";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { renderResultChartBase64 } from "@/lib/chartRenderer";
import { buildPdfHtml } from "@/lib/pdfTemplate";
import { buildInsights } from "@/lib/insights";
import type { Category } from "@/lib/scoring";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
      quiz: true,
      user: true,
      answers: { include: { question: true } },
    },
  });

  if (!attempt) {
    return NextResponse.json(
      { error: "Attempt tidak ditemukan" },
      { status: 404 },
    );
  }
  if (attempt.userId !== session.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sortedAnswers = attempt.answers
    .slice()
    .sort((a, b) => a.question.order - b.question.order);

  const correctCount = sortedAnswers.filter((a) => a.isCorrect).length;
  const wrongCount = sortedAnswers.length - correctCount;

  const insights = buildInsights(
    attempt.category as Category,
    sortedAnswers.length,
    wrongCount,
    correctCount,
  );

  // 1) Build chart server-side
  const chartBase64 = await renderResultChartBase64(
    sortedAnswers.map((a, i) => ({
      label: `Soal ${i + 1}`,
      earned: a.pointsEarned,
      max: a.question.points,
      isCorrect: a.isCorrect,
    })),
  );

  // 2) Build HTML
  const html = buildPdfHtml({
    attemptId: attempt.id,
    userName: attempt.user.name,
    userEmail: attempt.user.email,
    quizTitle: attempt.quiz.title,
    quizDescription: attempt.quiz.description,
    takenAt: attempt.takenAt,
    score: attempt.score,
    maxScore: attempt.maxScore,
    percentage: attempt.percentage,
    category: attempt.category,
    insights,
    chartBase64,
    answers: sortedAnswers.map((a) => ({
      questionOrder: a.question.order,
      questionText: a.question.text,
      selectedAnswer: a.selectedAnswer,
      correctAnswer: a.question.correctAnswer,
      isCorrect: a.isCorrect,
      pointsEarned: a.pointsEarned,
      points: a.question.points,
    })),
  });

  // 3) Render PDF via Puppeteer
  const browser = await puppeteer.launch({
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
    headless: true,
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    const pdfBytes = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "16mm", right: "12mm", bottom: "16mm", left: "12mm" },
    });

    const body = new Uint8Array(pdfBytes);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="quiz-result-${attempt.id}.pdf"`,
        "Content-Length": String(body.length),
        "Cache-Control": "no-store",
      },
    });
  } finally {
    await browser.close();
  }
}
