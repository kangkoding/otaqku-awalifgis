import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { buildInsights } from "@/lib/insights";
import type { Category } from "@/lib/scoring";
import ResultChart from "@/components/ResultChart";
import LogoutButton from "@/components/LogoutButton";
import DownloadPdfButton from "@/components/DownloadPdfButton";

function categoryColor(category: string) {
  switch (category) {
    case "Beginner":
      return "bg-amber-100 text-amber-800 ring-amber-200";
    case "Intermediate":
      return "bg-sky-100 text-sky-800 ring-sky-200";
    case "Advanced":
      return "bg-emerald-100 text-emerald-800 ring-emerald-200";
    default:
      return "bg-slate-100 text-slate-800 ring-slate-200";
  }
}

export default async function ResultPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/");

  const { id } = await params;

  const attempt = await prisma.attempt.findUnique({
    where: { id },
    include: {
      quiz: true,
      user: true,
      answers: { include: { question: true } },
    },
  });

  if (!attempt) notFound();
  if (attempt.userId !== session.userId) {
    // Hide existence — show 404 instead of 403 to avoid leaking info.
    notFound();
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

  const chartData = sortedAnswers.map((a, i) => ({
    label: `Soal ${i + 1}`,
    earned: a.pointsEarned,
    max: a.question.points,
    isCorrect: a.isCorrect,
  }));

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/history"
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              ← Riwayat
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <DownloadPdfButton attemptId={attempt.id} />
            <LogoutButton />
          </div>
        </header>

        {/* Summary card */}
        <section className="bg-white rounded-2xl shadow ring-1 ring-slate-200 p-8 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
            <div>
              <p className="text-sm text-slate-500 mb-1">Hasil Quiz</p>
              <h1 className="text-2xl font-bold text-slate-900">
                {attempt.quiz.title}
              </h1>
              <p className="text-slate-600 mt-2 text-sm">
                {attempt.user.name} ({attempt.user.email})
              </p>
              <p className="text-slate-500 text-sm mt-1">
                {new Date(attempt.takenAt).toLocaleString("id-ID", {
                  dateStyle: "full",
                  timeStyle: "short",
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-5xl font-bold text-indigo-600">
                {attempt.percentage.toFixed(1)}%
              </p>
              <p className="text-slate-600 text-sm mt-1">
                {attempt.score} dari {attempt.maxScore} poin
              </p>
              <span
                className={`inline-block mt-3 text-sm font-semibold px-3 py-1 rounded-full ring-1 ${categoryColor(
                  attempt.category,
                )}`}
              >
                {attempt.category}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-200">
            <div>
              <p className="text-xs text-slate-500">Soal benar</p>
              <p className="text-2xl font-bold text-emerald-600">
                {correctCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Soal salah</p>
              <p className="text-2xl font-bold text-rose-600">{wrongCount}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Total soal</p>
              <p className="text-2xl font-bold text-slate-900">
                {sortedAnswers.length}
              </p>
            </div>
          </div>
        </section>

        {/* Chart */}
        <section className="bg-white rounded-2xl shadow ring-1 ring-slate-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Performa per Soal
          </h2>
          <ResultChart data={chartData} />
        </section>

        {/* Insights */}
        <section className="bg-white rounded-2xl shadow ring-1 ring-slate-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Insights
          </h2>
          <ul className="space-y-2">
            {insights.map((line, i) => (
              <li key={i} className="text-sm text-slate-700 leading-relaxed">
                {line}
              </li>
            ))}
          </ul>
        </section>

        {/* Per-question breakdown */}
        <section className="bg-white rounded-2xl shadow ring-1 ring-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Detail per Soal
          </h2>
          <ol className="space-y-4">
            {sortedAnswers.map((a, i) => (
              <li
                key={a.id}
                className={`rounded-xl border p-4 ${
                  a.isCorrect
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-rose-200 bg-rose-50/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex-shrink-0 w-7 h-7 rounded-full font-semibold text-sm flex items-center justify-center text-white ${
                      a.isCorrect ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                    aria-label={a.isCorrect ? "Benar" : "Salah"}
                  >
                    {a.isCorrect ? "✓" : "✗"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-500 mb-1">
                      Soal {i + 1} • {a.pointsEarned}/{a.question.points} poin
                    </p>
                    <p className="font-medium text-slate-900 mb-2">
                      {a.question.text}
                    </p>
                    <div className="text-sm space-y-1">
                      <p>
                        <span className="text-slate-500">Jawaban kamu: </span>
                        <span
                          className={
                            a.isCorrect ? "text-emerald-700" : "text-rose-700"
                          }
                        >
                          {a.selectedAnswer || "(tidak dijawab)"}
                        </span>
                      </p>
                      {!a.isCorrect && (
                        <p>
                          <span className="text-slate-500">
                            Jawaban benar:{" "}
                          </span>
                          <span className="text-emerald-700 font-medium">
                            {a.question.correctAnswer}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
