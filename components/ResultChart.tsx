"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

export type ResultChartData = {
  label: string;
  earned: number;
  max: number;
  isCorrect: boolean;
};

export default function ResultChart({ data }: { data: ResultChartData[] }) {
  const labels = data.map((d) => d.label);
  const maxScore = Math.max(...data.map((d) => d.max), 10);

  const chartData = {
    labels,
    datasets: [
      {
        label: "Skor diperoleh",
        data: data.map((d) => d.earned),
        backgroundColor: data.map((d) =>
          d.isCorrect ? "rgba(16, 185, 129, 0.85)" : "rgba(244, 63, 94, 0.85)",
        ),
        borderColor: data.map((d) =>
          d.isCorrect ? "rgb(5, 150, 105)" : "rgb(225, 29, 72)",
        ),
        borderWidth: 1,
        borderRadius: 6,
      },
      {
        label: "Skor maksimal",
        data: data.map((d) => d.max),
        backgroundColor: "rgba(148, 163, 184, 0.25)",
        borderColor: "rgba(148, 163, 184, 0.6)",
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" as const },
      tooltip: {
        callbacks: {
          afterLabel: (ctx: { dataIndex: number; datasetIndex: number }) => {
            if (ctx.datasetIndex === 0) {
              const item = data[ctx.dataIndex];
              return item.isCorrect ? "Benar ✓" : "Salah ✗";
            }
            return "";
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        suggestedMax: maxScore,
        ticks: { stepSize: Math.max(1, Math.floor(maxScore / 5)) },
      },
    },
  };

  return (
    <div className="h-72 sm:h-80">
      <Bar data={chartData} options={options} />
    </div>
  );
}
