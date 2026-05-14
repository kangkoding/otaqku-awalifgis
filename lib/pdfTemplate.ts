type PdfAnswer = {
  questionOrder: number;
  questionText: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  pointsEarned: number;
  points: number;
};

export type PdfData = {
  attemptId: string;
  userName: string;
  userEmail: string;
  quizTitle: string;
  quizDescription?: string | null;
  takenAt: Date;
  score: number;
  maxScore: number;
  percentage: number;
  category: string;
  answers: PdfAnswer[];
  insights: string[];
  chartBase64: string;
};

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function categoryColors(category: string): { bg: string; fg: string } {
  switch (category) {
    case "Beginner":
      return { bg: "#fef3c7", fg: "#92400e" };
    case "Intermediate":
      return { bg: "#e0f2fe", fg: "#075985" };
    case "Advanced":
      return { bg: "#d1fae5", fg: "#065f46" };
    default:
      return { bg: "#e2e8f0", fg: "#1e293b" };
  }
}

export function buildPdfHtml(data: PdfData): string {
  const c = categoryColors(data.category);
  const dateStr = data.takenAt.toLocaleString("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
  });

  const correctCount = data.answers.filter((a) => a.isCorrect).length;
  const wrongCount = data.answers.length - correctCount;

  const answerRows = data.answers
    .map((a, i) => {
      const statusBg = a.isCorrect ? "#d1fae5" : "#fee2e2";
      const statusFg = a.isCorrect ? "#065f46" : "#991b1b";
      const statusLabel = a.isCorrect ? "✓ Benar" : "✗ Salah";
      const correctRow = a.isCorrect
        ? ""
        : `<div class="ans-correct"><strong>Jawaban benar:</strong> ${escapeHtml(
            a.correctAnswer,
          )}</div>`;
      return `
        <tr>
          <td class="num">${i + 1}</td>
          <td>
            <div class="q-text">${escapeHtml(a.questionText)}</div>
            <div class="ans-user"><strong>Jawaban kamu:</strong> ${escapeHtml(
              a.selectedAnswer || "(tidak dijawab)",
            )}</div>
            ${correctRow}
          </td>
          <td class="points">${a.pointsEarned}/${a.points}</td>
          <td>
            <span class="badge" style="background:${statusBg};color:${statusFg};">${statusLabel}</span>
          </td>
        </tr>`;
    })
    .join("");

  const insightsList = data.insights
    .map((line) => `<li>${escapeHtml(line)}</li>`)
    .join("");

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>Quiz Result — ${escapeHtml(data.quizTitle)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #0f172a;
    margin: 0;
    padding: 32px 36px;
    font-size: 12px;
    line-height: 1.5;
    background: #ffffff;
  }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 14px; margin: 24px 0 10px; color: #334155; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
  .header { border-bottom: 2px solid #4f46e5; padding-bottom: 14px; margin-bottom: 18px; }
  .meta { color: #64748b; font-size: 11px; margin-top: 2px; }
  .summary {
    display: flex;
    justify-content: space-between;
    gap: 20px;
    margin-bottom: 16px;
    padding: 16px;
    background: #f8fafc;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
  }
  .summary-left { font-size: 12px; }
  .summary-left p { margin: 2px 0; }
  .summary-right { text-align: right; }
  .percentage { font-size: 32px; font-weight: 800; color: #4f46e5; line-height: 1; }
  .score-detail { font-size: 11px; color: #64748b; margin-top: 4px; }
  .badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 999px;
    font-weight: 600;
    font-size: 11px;
  }
  .badge-cat {
    background: ${c.bg};
    color: ${c.fg};
    margin-top: 6px;
  }
  .stats {
    display: flex;
    gap: 12px;
    margin-bottom: 18px;
  }
  .stat {
    flex: 1;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 10px 14px;
  }
  .stat .label { font-size: 10px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .stat .value { font-size: 20px; font-weight: 700; }
  .chart-wrap {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 12px;
    margin-bottom: 18px;
    text-align: center;
  }
  .chart-wrap img { max-width: 100%; height: auto; }
  ul.insights { padding-left: 18px; margin: 0; }
  ul.insights li { margin-bottom: 4px; }
  table.qtable { width: 100%; border-collapse: collapse; font-size: 11px; }
  table.qtable th, table.qtable td {
    border: 1px solid #e2e8f0;
    padding: 8px 10px;
    vertical-align: top;
    text-align: left;
  }
  table.qtable th { background: #f1f5f9; font-weight: 600; color: #334155; }
  table.qtable td.num, table.qtable td.points { text-align: center; white-space: nowrap; }
  .q-text { font-weight: 600; margin-bottom: 4px; }
  .ans-user { color: #475569; font-size: 11px; }
  .ans-correct { color: #047857; font-size: 11px; margin-top: 2px; }
  footer { margin-top: 24px; font-size: 10px; color: #94a3b8; text-align: center; }
</style>
</head>
<body>
  <div class="header">
    <h1>${escapeHtml(data.quizTitle)}</h1>
    <p class="meta">${escapeHtml(data.userName)} (${escapeHtml(data.userEmail)}) • ${escapeHtml(dateStr)}</p>
    <p class="meta">Attempt ID: <code>${escapeHtml(data.attemptId)}</code></p>
  </div>

  <div class="summary">
    <div class="summary-left">
      ${
        data.quizDescription ? `<p>${escapeHtml(data.quizDescription)}</p>` : ""
      }
      <p><strong>Total Soal:</strong> ${data.answers.length}</p>
      <p><strong>Skor:</strong> ${data.score} dari ${data.maxScore} poin</p>
    </div>
    <div class="summary-right">
      <div class="percentage">${data.percentage.toFixed(1)}%</div>
      <div class="score-detail">${data.score}/${data.maxScore} poin</div>
      <span class="badge badge-cat">${escapeHtml(data.category)}</span>
    </div>
  </div>

  <div class="stats">
    <div class="stat">
      <div class="label">Soal Benar</div>
      <div class="value" style="color:#059669;">${correctCount}</div>
    </div>
    <div class="stat">
      <div class="label">Soal Salah</div>
      <div class="value" style="color:#dc2626;">${wrongCount}</div>
    </div>
    <div class="stat">
      <div class="label">Akurasi</div>
      <div class="value">${data.percentage.toFixed(1)}%</div>
    </div>
  </div>

  <h2>Performa per Soal</h2>
  <div class="chart-wrap">
    <img src="data:image/png;base64,${data.chartBase64}" alt="Performance chart" />
  </div>

  <h2>Insights</h2>
  <ul class="insights">${insightsList}</ul>

  <h2>Detail per Soal</h2>
  <table class="qtable">
    <thead>
      <tr>
        <th style="width:30px;">#</th>
        <th>Soal & Jawaban</th>
        <th style="width:60px;">Poin</th>
        <th style="width:80px;">Status</th>
      </tr>
    </thead>
    <tbody>
      ${answerRows}
    </tbody>
  </table>

  <footer>
    Generated by OtaQku Quiz App • ${new Date().toLocaleString("id-ID")}
  </footer>
</body>
</html>`;
}
