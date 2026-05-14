import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import QuizForm from "@/components/QuizForm";
import LogoutButton from "@/components/LogoutButton";

export default async function QuizPage() {
  const session = await getSession();
  if (!session) redirect("/");

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <header className="flex items-center justify-between mb-8">
          <div>
            <p className="text-sm text-slate-500">Logged in as</p>
            <p className="font-semibold text-slate-900">
              {session.name}{" "}
              <span className="text-slate-400 font-normal">
                ({session.email})
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/history"
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Riwayat
            </Link>
            <LogoutButton />
          </div>
        </header>

        <QuizForm />
      </div>
    </main>
  );
}
