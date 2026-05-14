import {
  calculateScore,
  getCategory,
  type QuestionForScoring,
  type AnswerInput,
} from "@/lib/scoring";

const QUESTIONS: QuestionForScoring[] = [
  { id: "q1", correctAnswer: "A", points: 10 },
  { id: "q2", correctAnswer: "B", points: 10 },
  { id: "q3", correctAnswer: "C", points: 10 },
  { id: "q4", correctAnswer: "D", points: 10 },
  { id: "q5", correctAnswer: "A", points: 20 },
];

describe("getCategory", () => {
  it("returns Beginner at the lower boundary (0%)", () => {
    expect(getCategory(0)).toBe("Beginner");
  });

  it("returns Beginner at the upper Beginner boundary (40%)", () => {
    expect(getCategory(40)).toBe("Beginner");
  });

  it("returns Intermediate just above 40% (41%)", () => {
    expect(getCategory(41)).toBe("Intermediate");
  });

  it("returns Intermediate at the upper Intermediate boundary (70%)", () => {
    expect(getCategory(70)).toBe("Intermediate");
  });

  it("returns Advanced just above 70% (71%)", () => {
    expect(getCategory(71)).toBe("Advanced");
  });

  it("returns Advanced at 100%", () => {
    expect(getCategory(100)).toBe("Advanced");
  });
});

describe("calculateScore", () => {
  it("scores all-correct answers as 100% and Advanced category", () => {
    const answers: AnswerInput[] = [
      { questionId: "q1", selectedAnswer: "A" },
      { questionId: "q2", selectedAnswer: "B" },
      { questionId: "q3", selectedAnswer: "C" },
      { questionId: "q4", selectedAnswer: "D" },
      { questionId: "q5", selectedAnswer: "A" },
    ];

    const result = calculateScore(QUESTIONS, answers);

    expect(result.score).toBe(60);
    expect(result.maxScore).toBe(60);
    expect(result.percentage).toBe(100);
    expect(result.category).toBe("Advanced");
    expect(result.scoredAnswers).toHaveLength(5);
    expect(result.scoredAnswers.every((a) => a.isCorrect)).toBe(true);
  });

  it("scores all-wrong answers as 0% and Beginner category", () => {
    const answers: AnswerInput[] = [
      { questionId: "q1", selectedAnswer: "X" },
      { questionId: "q2", selectedAnswer: "X" },
      { questionId: "q3", selectedAnswer: "X" },
      { questionId: "q4", selectedAnswer: "X" },
      { questionId: "q5", selectedAnswer: "X" },
    ];

    const result = calculateScore(QUESTIONS, answers);

    expect(result.score).toBe(0);
    expect(result.percentage).toBe(0);
    expect(result.category).toBe("Beginner");
    expect(result.scoredAnswers.every((a) => !a.isCorrect)).toBe(true);
    expect(result.scoredAnswers.every((a) => a.pointsEarned === 0)).toBe(true);
  });

  it("scores partially correct answers and accumulates points correctly", () => {
    // 3 correct (q1, q2, q5 with 20pt) → 10 + 10 + 20 = 40 / 60 ≈ 66.67%
    const answers: AnswerInput[] = [
      { questionId: "q1", selectedAnswer: "A" },
      { questionId: "q2", selectedAnswer: "B" },
      { questionId: "q3", selectedAnswer: "X" },
      { questionId: "q4", selectedAnswer: "X" },
      { questionId: "q5", selectedAnswer: "A" },
    ];

    const result = calculateScore(QUESTIONS, answers);

    expect(result.score).toBe(40);
    expect(result.maxScore).toBe(60);
    expect(result.percentage).toBe(66.67);
    expect(result.category).toBe("Intermediate");
  });

  it("treats unanswered questions as wrong with 0 points", () => {
    const answers: AnswerInput[] = [
      { questionId: "q1", selectedAnswer: "A" },
      // q2..q5 omitted
    ];

    const result = calculateScore(QUESTIONS, answers);

    expect(result.score).toBe(10);
    expect(result.maxScore).toBe(60);
    expect(result.scoredAnswers).toHaveLength(5);
    const q3 = result.scoredAnswers.find((a) => a.questionId === "q3");
    expect(q3?.isCorrect).toBe(false);
    expect(q3?.selectedAnswer).toBe("");
  });

  it("returns 0% when there are no questions", () => {
    const result = calculateScore([], []);
    expect(result.score).toBe(0);
    expect(result.maxScore).toBe(0);
    expect(result.percentage).toBe(0);
    expect(result.category).toBe("Beginner");
  });

  it("places the boundary correctly: 40% stays Beginner", () => {
    // 2 of 5 correct, equal points → 20/50 = 40%
    const equalQs: QuestionForScoring[] = [
      { id: "a", correctAnswer: "1", points: 10 },
      { id: "b", correctAnswer: "1", points: 10 },
      { id: "c", correctAnswer: "1", points: 10 },
      { id: "d", correctAnswer: "1", points: 10 },
      { id: "e", correctAnswer: "1", points: 10 },
    ];
    const answers: AnswerInput[] = [
      { questionId: "a", selectedAnswer: "1" },
      { questionId: "b", selectedAnswer: "1" },
      { questionId: "c", selectedAnswer: "0" },
      { questionId: "d", selectedAnswer: "0" },
      { questionId: "e", selectedAnswer: "0" },
    ];

    const result = calculateScore(equalQs, answers);
    expect(result.percentage).toBe(40);
    expect(result.category).toBe("Beginner");
  });
});
