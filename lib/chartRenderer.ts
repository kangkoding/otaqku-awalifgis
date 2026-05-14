import { ChartJSNodeCanvas } from "chartjs-node-canvas";
import type { ChartConfiguration } from "chart.js";

export type ServerChartData = {
  label: string;
  earned: number;
  max: number;
  isCorrect: boolean;
};

const WIDTH = 900;
const HEIGHT = 420;

let canvasInstance: ChartJSNodeCanvas | null = null;

function getCanvas(): ChartJSNodeCanvas {
  if (!canvasInstance) {
    canvasInstance = new ChartJSNodeCanvas({
      width: WIDTH,
      height: HEIGHT,
      backgroundColour: "white",
    });
  }
  return canvasInstance;
}

/**
 * Render the result chart server-side and return it as a base64 PNG string
 * (without the data URI prefix). Mirrors the visual style of <ResultChart/>.
 */
export async function renderResultChartBase64(
  data: ServerChartData[],
): Promise<string> {
  const labels = data.map((d) => d.label);
  const maxScore = Math.max(...data.map((d) => d.max), 10);

  const config: ChartConfiguration<"bar"> = {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "Skor diperoleh",
          data: data.map((d) => d.earned),
          backgroundColor: data.map((d) =>
            d.isCorrect
              ? "rgba(16, 185, 129, 0.85)"
              : "rgba(244, 63, 94, 0.85)",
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
    },
    options: {
      responsive: false,
      plugins: {
        legend: { position: "top" },
        title: {
          display: true,
          text: "Performa per Soal",
          font: { size: 18, weight: "bold" },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          suggestedMax: maxScore,
          ticks: { stepSize: Math.max(1, Math.floor(maxScore / 5)) },
        },
      },
    },
  };

  const buffer = await getCanvas().renderToBuffer(config, "image/png");
  return buffer.toString("base64");
}
