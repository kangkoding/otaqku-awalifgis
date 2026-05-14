"use client";

import { useState } from "react";

export default function DownloadPdfButton({
  attemptId,
}: {
  attemptId: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/result/${attemptId}/pdf`);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Gagal generate PDF");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `quiz-result-${attemptId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end">
      <button
        type="button"
        onClick={handleDownload}
        disabled={loading}
        className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors"
      >
        {loading ? "Membuat PDF..." : "⬇ Download PDF"}
      </button>
      {error && (
        <p className="text-xs text-rose-600 mt-1 max-w-xs text-right">
          {error}
        </p>
      )}
    </div>
  );
}
