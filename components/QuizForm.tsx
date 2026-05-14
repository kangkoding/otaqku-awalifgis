"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type QuizQuestion = {
  id: string;
  text: string;
  options: string[];
  points: number;
  order: number;
};

type QuizPayload = {
  quiz: { id: string; title: string; description: string | null };
  questions: QuizQuestion[];
};

export default function QuizForm() {
  const router = useRouter();
  const [data, setData] = useState<QuizPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/quiz")
      .then(async (r) => {
        if (!r.ok) throw new Error("Gagal memuat quiz");
        return (await r.json()) as QuizPayload;
      })
      .then((p) => {
        if (alive) setData(p);
      })
      .catch((e) => {
        if (alive) setLoadError(e instanceof Error ? e.message : "Error");
      });
    return () => {
      alive = false;
    };
  }, []);

  function pickAnswer(questionId: string, option: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!data) return;
    setError(null);

    const unanswered = data.questions.filter((q) => !answers[q.id]);
    if (unanswered.length > 0) {
      setError(
        `Masih ada ${unanswered.length} soal yang belum dijawab. Lengkapi semua sebelum submit.`,
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: data.quiz.id,
          answers: Object.entries(answers).map(
            ([questionId, selectedAnswer]) => ({
              questionId,
              selectedAnswer,
            }),
          ),
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json?.error ?? "Gagal submit");

      router.push(`/result/${json.attemptId}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      setSubmitting(false);
    }
  }

  if (loadError) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-rose-700">
        {loadError}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white rounded-xl shadow ring-1 ring-slate-200 p-8 text-center text-slate-500">
        Memuat quiz...
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const totalCount = data.questions.length;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="bg-white rounded-2xl shadow ring-1 ring-slate-200 p-6">
        <h1 className="text-2xl font-bold text-slate-900">{data.quiz.title}</h1>
        {data.quiz.description && (
          <p className="text-slate-600 mt-2">{data.quiz.description}</p>
        )}
        <div className="mt-4 flex items-center gap-2 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-medium">
            {answeredCount}/{totalCount} dijawab
          </span>
          <span>•</span>
          <span>{totalCount} soal</span>
        </div>
      </section>

      <ol className="space-y-4">
        {data.questions.map((q, idx) => (
          <li
            key={q.id}
            className="bg-white rounded-2xl shadow ring-1 ring-slate-200 p-6"
          >
            <div className="flex items-start gap-3 mb-4">
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-sm flex items-center justify-center">
                {idx + 1}
              </span>
              <h2 className="font-medium text-slate-900 leading-snug pt-1">
                {q.text}
              </h2>
            </div>
            <div className="space-y-2 ml-11">
              {q.options.map((opt) => {
                const checked = answers[q.id] === opt;
                return (
                  <label
                    key={opt}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${
                      checked
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      value={opt}
                      checked={checked}
                      onChange={() => pickAnswer(q.id, opt)}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-800">{opt}</span>
                  </label>
                );
              })}
            </div>
          </li>
        ))}
      </ol>

      {error && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow ring-1 ring-slate-200 p-6 flex items-center justify-between sticky bottom-4">
        <p className="text-sm text-slate-600">
          {answeredCount === totalCount
            ? "Semua soal sudah dijawab. Siap submit?"
            : `Masih ${totalCount - answeredCount} soal yang belum dijawab.`}
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold rounded-lg px-6 py-2.5 transition-colors"
        >
          {submitting ? "Mengirim..." : "Submit Semua Jawaban"}
        </button>
      </div>
    </form>
  );
}
