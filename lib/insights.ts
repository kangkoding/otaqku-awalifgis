import type { Category } from "./scoring";

export function buildInsights(
  category: Category,
  totalQuestions: number,
  wrongCount: number,
  correctCount: number,
): string[] {
  const insights: string[] = [];

  if (wrongCount === 0) {
    insights.push(
      `🎉 Sempurna! Kamu menjawab semua ${totalQuestions} soal dengan benar.`,
    );
  } else if (correctCount === 0) {
    insights.push(
      `Kamu menjawab semua ${totalQuestions} soal dengan tidak tepat. Jangan menyerah, coba pelajari materi dasarnya kembali.`,
    );
  } else {
    insights.push(
      `Kamu menjawab ${wrongCount} soal dengan tidak tepat dari total ${totalQuestions} soal.`,
    );
  }

  switch (category) {
    case "Beginner":
      insights.push(
        "Performa kamu masuk kategori Beginner. Fokus dulu pada konsep fundamental sebelum lanjut ke topik lanjutan.",
      );
      insights.push(
        "Saran: review tiap soal yang salah, baca penjelasan jawaban benar, lalu coba retake quiz untuk melihat perkembangan.",
      );
      break;
    case "Intermediate":
      insights.push(
        "Performa kamu masuk kategori Intermediate. Sudah cukup baik, tapi masih ada ruang untuk meningkat.",
      );
      insights.push(
        "Saran: identifikasi pola soal yang masih sering salah, lalu perdalam topik tersebut untuk capai kategori Advanced.",
      );
      break;
    case "Advanced":
      insights.push(
        "Performa kamu masuk kategori Advanced. Pemahaman kamu sudah sangat baik!",
      );
      if (wrongCount > 0) {
        insights.push(
          "Saran: review soal yang masih salah untuk mendapat skor sempurna pada attempt berikutnya.",
        );
      } else {
        insights.push(
          "Saran: tantang diri dengan quiz yang lebih sulit atau bantu teman yang masih belajar.",
        );
      }
      break;
  }

  return insights;
}
