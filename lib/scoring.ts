/**
 * Scoring & categorization helpers — kept pure to be easy to unit test.
 */

export type AnswerInput = {
  questionId: string;
  selectedAnswer: string;
};

export type QuestionForScoring = {
  id: string;
  correctAnswer: string;
  points: number;
};

export type ScoredAnswer = {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  pointsEarned: number;
};

export type ScoreResult = {
  score: number;
  maxScore: number;
  percentage: number;
  category: Category;
  scoredAnswers: ScoredAnswer[];
};

export type Category = "Beginner" | "Intermediate" | "Advanced";

/**
 * Determine performance category based on percentage.
 *  - 0–40%   → Beginner
 *  - 41–70%  → Intermediate
 *  - 71–100% → Advanced
 */
export function getCategory(percentage: number): Category {
  if (percentage <= 40) return "Beginner";
  if (percentage <= 70) return "Intermediate";
  return "Advanced";
}

/**
 * Calculate the total score for a set of answers against the actual questions.
 * Unanswered questions count as wrong with 0 points earned.
 */
export function calculateScore(
  questions: QuestionForScoring[],
  answers: AnswerInput[],
): ScoreResult {
  const answerMap = new Map(
    answers.map((a) => [a.questionId, a.selectedAnswer]),
  );

  let score = 0;
  let maxScore = 0;
  const scoredAnswers: ScoredAnswer[] = [];

  for (const q of questions) {
    maxScore += q.points;
    const selectedAnswer = answerMap.get(q.id) ?? "";
    const isCorrect = selectedAnswer === q.correctAnswer;
    const pointsEarned = isCorrect ? q.points : 0;
    if (isCorrect) score += pointsEarned;

    scoredAnswers.push({
      questionId: q.id,
      selectedAnswer,
      isCorrect,
      pointsEarned,
    });
  }

  const percentage =
    maxScore === 0 ? 0 : Math.round((score / maxScore) * 10000) / 100;

  return {
    score,
    maxScore,
    percentage,
    category: getCategory(percentage),
    scoredAnswers,
  };
}
