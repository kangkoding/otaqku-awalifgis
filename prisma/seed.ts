import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clean up existing seed data so the seed is idempotent
  await prisma.answer.deleteMany();
  await prisma.attempt.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();

  const quiz = await prisma.quiz.create({
    data: {
      title: "General Knowledge & Tech Quiz",
      description:
        "Uji pemahaman dasar kamu seputar teknologi, web development, dan pengetahuan umum dalam 8 soal pilihan ganda.",
      questions: {
        create: [
          {
            order: 1,
            text: "Apa kepanjangan dari HTML?",
            options: [
              "Hyper Trainer Marking Language",
              "Hyper Text Markup Language",
              "Hyper Text Marketing Language",
              "Home Tool Markup Language",
            ],
            correctAnswer: "Hyper Text Markup Language",
            points: 10,
          },
          {
            order: 2,
            text: "Bahasa pemrograman apa yang dijalankan di browser?",
            options: ["Java", "Python", "JavaScript", "C++"],
            correctAnswer: "JavaScript",
            points: 10,
          },
          {
            order: 3,
            text: "Manakah yang BUKAN database relasional?",
            options: ["PostgreSQL", "MySQL", "MongoDB", "SQLite"],
            correctAnswer: "MongoDB",
            points: 10,
          },
          {
            order: 4,
            text: "Apa fungsi utama Docker?",
            options: [
              "Mengirim email",
              "Containerization aplikasi",
              "Editor kode",
              "Sistem operasi",
            ],
            correctAnswer: "Containerization aplikasi",
            points: 10,
          },
          {
            order: 5,
            text: "Framework apa yang dipakai untuk SSR di React?",
            options: ["Express", "Next.js", "Laravel", "Django"],
            correctAnswer: "Next.js",
            points: 10,
          },
          {
            order: 6,
            text: "Method HTTP apa yang biasa digunakan untuk membuat resource baru?",
            options: ["GET", "PUT", "DELETE", "POST"],
            correctAnswer: "POST",
            points: 10,
          },
          {
            order: 7,
            text: "Apa yang dihasilkan oleh perintah `git commit`?",
            options: [
              "Membuat snapshot perubahan",
              "Menghapus file",
              "Mengirim file ke server",
              "Membuat branch baru",
            ],
            correctAnswer: "Membuat snapshot perubahan",
            points: 10,
          },
          {
            order: 8,
            text: "Manakah ORM untuk Node.js dan TypeScript yang menyediakan type-safety?",
            options: ["Sequelize", "TypeORM", "Prisma", "Semua benar"],
            correctAnswer: "Semua benar",
            points: 10,
          },
        ],
      },
    },
    include: { questions: true },
  });

  console.log(
    `✅ Seeded quiz "${quiz.title}" with ${quiz.questions.length} questions`,
  );
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
