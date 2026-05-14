import { redirect } from "next/navigation";
import LandingForm from "@/components/LandingForm";
import { getSession } from "@/lib/session";

export default async function HomePage() {
  const session = await getSession();
  if (session) {
    redirect("/quiz");
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-br from-indigo-50 via-white to-sky-50">
      <div className="w-full max-w-xl">
        <div className="text-center mb-10">
          <span className="inline-block text-xs font-semibold tracking-widest uppercase text-indigo-600 mb-3">
            OtaQku Quiz Platform
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 mb-3">
            Quiz & Report App
          </h1>
          <p className="text-slate-600 text-base sm:text-lg">
            Uji pemahaman, dapatkan laporan performa lengkap, dan unduh hasilnya
            sebagai PDF.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl ring-1 ring-slate-200 p-8">
          <h2 className="text-xl font-semibold text-slate-900 mb-1">
            Mulai Quiz
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Masukkan nama dan email kamu untuk mulai mengerjakan quiz.
          </p>
          <LandingForm />
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Tidak butuh password. Cukup email untuk mengidentifikasi hasilmu.
        </p>
      </div>
    </main>
  );
}
