/**
 * Tests for POST /api/quiz/submit
 *
 * We mock the Prisma client and session helper so the route can run in Jest
 * without needing a real DB or Next.js request context.
 */

// --- Mocks must be declared before the route is imported. ---

const mockFindUnique = jest.fn();
const mockCreate = jest.fn();
const mockGetSession = jest.fn();

jest.mock("@/lib/prisma", () => ({
  prisma: {
    quiz: { findUnique: (args: unknown) => mockFindUnique(args) },
    attempt: { create: (args: unknown) => mockCreate(args) },
  },
}));

jest.mock("@/lib/session", () => ({
  getSession: () => mockGetSession(),
}));

// next/server depends on Web APIs. ts-jest in node env doesn't ship them,
// so we import after mocks are in place.
import { POST } from "@/app/api/quiz/submit/route";

function makeRequest(body: unknown): Request {
  return new Request("http://localhost/api/quiz/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/quiz/submit", () => {
  beforeEach(() => {
    mockFindUnique.mockReset();
    mockCreate.mockReset();
    mockGetSession.mockReset();
  });

  it("returns 401 when there is no session", async () => {
    mockGetSession.mockResolvedValue(null);
    const res = await POST(makeRequest({ quizId: "q1", answers: [] }));
    expect(res.status).toBe(401);
  });

  it("returns 400 when body is not valid JSON", async () => {
    mockGetSession.mockResolvedValue({
      userId: "u1",
      email: "u@x.com",
      name: "U",
    });
    const res = await POST(makeRequest("not-json{"));
    expect(res.status).toBe(400);
  });

  it("returns 400 when quizId is missing", async () => {
    mockGetSession.mockResolvedValue({
      userId: "u1",
      email: "u@x.com",
      name: "U",
    });
    const res = await POST(
      makeRequest({ answers: [{ questionId: "q1", selectedAnswer: "A" }] }),
    );
    expect(res.status).toBe(400);
  });

  it("returns 400 when answers array is empty", async () => {
    mockGetSession.mockResolvedValue({
      userId: "u1",
      email: "u@x.com",
      name: "U",
    });
    const res = await POST(makeRequest({ quizId: "q1", answers: [] }));
    expect(res.status).toBe(400);
  });

  it("returns 400 for malformed answer entries", async () => {
    mockGetSession.mockResolvedValue({
      userId: "u1",
      email: "u@x.com",
      name: "U",
    });
    const res = await POST(
      makeRequest({
        quizId: "q1",
        answers: [{ questionId: 123, selectedAnswer: "A" }],
      }),
    );
    expect(res.status).toBe(400);
  });

  it("returns 404 when quiz is not found", async () => {
    mockGetSession.mockResolvedValue({
      userId: "u1",
      email: "u@x.com",
      name: "U",
    });
    mockFindUnique.mockResolvedValue(null);

    const res = await POST(
      makeRequest({
        quizId: "nope",
        answers: [{ questionId: "q1", selectedAnswer: "A" }],
      }),
    );
    expect(res.status).toBe(404);
  });

  it("scores correctly, persists the attempt, and returns the expected shape", async () => {
    mockGetSession.mockResolvedValue({
      userId: "u1",
      email: "u@x.com",
      name: "U",
    });

    mockFindUnique.mockResolvedValue({
      id: "quiz1",
      questions: [
        { id: "q1", correctAnswer: "A", points: 10 },
        { id: "q2", correctAnswer: "B", points: 10 },
        { id: "q3", correctAnswer: "C", points: 10 },
      ],
    });

    mockCreate.mockResolvedValue({ id: "attempt-123" });

    const res = await POST(
      makeRequest({
        quizId: "quiz1",
        answers: [
          { questionId: "q1", selectedAnswer: "A" }, // correct
          { questionId: "q2", selectedAnswer: "X" }, // wrong
          { questionId: "q3", selectedAnswer: "C" }, // correct
        ],
      }),
    );

    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({
      attemptId: "attempt-123",
      score: 20,
      maxScore: 30,
      percentage: 66.67,
      category: "Intermediate",
    });

    expect(mockCreate).toHaveBeenCalledTimes(1);
    const createArgs = mockCreate.mock.calls[0][0];
    expect(createArgs.data.userId).toBe("u1");
    expect(createArgs.data.quizId).toBe("quiz1");
    expect(createArgs.data.score).toBe(20);
    expect(createArgs.data.maxScore).toBe(30);
    expect(createArgs.data.category).toBe("Intermediate");
    expect(createArgs.data.answers.create).toHaveLength(3);
  });
});
