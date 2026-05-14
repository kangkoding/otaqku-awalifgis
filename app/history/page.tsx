import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import LogoutButton from "@/components/LogoutButton";

function categoryColor(category: string) {
  switch (category) {
    case "Beginner":
      return "bg-amber-100 text-amber-800";
    case "Intermediate":
      return "bg-sky-100 text-sky-800";
    case "Advanced":
      return "bg-emerald-100 text-emerald-800";
    default:
      return "bg-slate-100 text-slate-800";
  }
}

export default async function HistoryPage() {
  const session = await getSession();
  if (!session) redirect("/");

  const attempts = await prisma.attempt.findMany({
    where: { userId: session.userId },
    orderBy: { takenAt: "desc" },
    include: { quiz: { select: { title: true } } },
  });

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Riwayat Attempt
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Semua hasil quiz yang pernah kamu kerjakan.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/quiz"
              className="text-sm bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2 rounded-lg"
            >
              Mulai Quiz Baru
            </Link>
            <LogoutButton />
          </div>
        </header>

        {attempts.length === 0 ? (
          <div className="bg-white rounded-2xl shadow ring-1 ring-slate-200 p-10 text-center">
            <p className="text-slate-600 mb-4">
              Kamu belum pernah mengerjakan quiz.
            </p>
            <Link
              href="/quiz"
              className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2.5 rounded-lg"
            >
              Mulai sekarang →
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {attempts.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/result/${a.id}`}
                  className="block bg-white rounded-xl shadow-sm ring-1 ring-slate-200 hover:ring-indigo-300 hover:shadow-md transition-all p-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h2 className="font-semibold text-slate-900 truncate">
                          {a.quiz.title}
                        </h2>
                        <span
                          className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${categoryColor(
                            a.category,
                          )}`}
                        >
                          {a.category}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500">
                        {new Date(a.takenAt).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-2xl font-bold text-slate-900">
                        {a.percentage.toFixed(1)}%
                      </p>
                      <p className="text-xs text-slate-500">
                        {a.score}/{a.maxScore} poin
                      </p>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
