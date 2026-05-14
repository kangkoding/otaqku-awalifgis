import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "quiz_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type SessionData = {
  userId: string;
  email: string;
  name: string;
};

function encode(data: SessionData): string {
  return Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
}

function decode(value: string | undefined): SessionData | null {
  if (!value) return null;
  try {
    const json = Buffer.from(value, "base64url").toString("utf8");
    const parsed = JSON.parse(json);
    if (
      typeof parsed?.userId === "string" &&
      typeof parsed?.email === "string" &&
      typeof parsed?.name === "string"
    ) {
      return parsed as SessionData;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Set the session cookie from a Server Component / Route Handler.
 */
export async function setSession(data: SessionData): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, encode(data), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

/**
 * Read the session from a Server Component / Route Handler.
 */
export async function getSession(): Promise<SessionData | null> {
  const store = await cookies();
  return decode(store.get(SESSION_COOKIE_NAME)?.value);
}

/**
 * Remove the session cookie.
 */
export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

/**
 * Read the session from a NextRequest (used by middleware).
 */
export function getSessionFromRequest(req: NextRequest): SessionData | null {
  return decode(req.cookies.get(SESSION_COOKIE_NAME)?.value);
}

/**
 * Set the session cookie on a NextResponse (used by middleware/edge).
 */
export function setSessionOnResponse(
  res: NextResponse,
  data: SessionData,
): void {
  res.cookies.set(SESSION_COOKIE_NAME, encode(data), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}
