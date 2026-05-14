import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSession } from "@/lib/session";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Body harus JSON valid" },
      { status: 400 },
    );
  }

  const { name, email } = (body ?? {}) as { name?: string; email?: string };

  if (!name || typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "Nama wajib diisi" }, { status: 400 });
  }
  if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email)) {
    return NextResponse.json({ error: "Email tidak valid" }, { status: 400 });
  }

  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.upsert({
    where: { email: normalizedEmail },
    update: { name: trimmedName },
    create: { email: normalizedEmail, name: trimmedName },
  });

  await setSession({
    userId: user.id,
    email: user.email,
    name: user.name,
  });

  return NextResponse.json({
    userId: user.id,
    email: user.email,
    name: user.name,
  });
}
