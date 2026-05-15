import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  await prisma.answer.deleteMany();
  await prisma.attempt.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();

  const quiz = await prisma.quiz.create({
    data: {
      title: "Brain & Self-Potential Quiz",
      description:
        "Uji pemahaman kamu seputar kesehatan otak, potensi diri, dan pengembangan SDM.",
      questions: {
        create: [
          {
            order: 1,
            text: "Bagian otak mana yang paling berperan dalam pengambilan keputusan rasional dan perencanaan jangka panjang?",
            options: [
              "Amigdala",
              "Korteks prefrontal",
              "Batang otak",
              "Cerebellum",
            ],
            correctAnswer: "Korteks prefrontal",
            points: 10,
          },
          {
            order: 2,
            text: "Manakah yang BUKAN merupakan tanda seseorang memiliki kecerdasan emosional (EQ) yang tinggi?",
            options: [
              "Mampu mengenali emosi diri sendiri",
              "Berempati terhadap perasaan orang lain",
              "Selalu mengikuti emosi tanpa kontrol",
              "Mampu mengelola stres dengan baik",
            ],
            correctAnswer: "Selalu mengikuti emosi tanpa kontrol",
            points: 10,
          },
          {
            order: 3,
            text: "Self-awareness atau kesadaran diri paling tepat didefinisikan sebagai...",
            options: [
              "Kemampuan menghafal informasi dengan cepat",
              "Kemampuan mengenali emosi, kelebihan, kekurangan, serta nilai diri sendiri",
              "Kemampuan mengikuti tren sosial",
              "Kemampuan menyelesaikan tugas tepat waktu",
            ],
            correctAnswer:
              "Kemampuan mengenali emosi, kelebihan, kekurangan, serta nilai diri sendiri",
            points: 10,
          },
          {
            order: 4,
            text: "Gaya kepemimpinan yang menekankan pemberian visi, inspirasi, dan pemberdayaan potensi tim disebut...",
            options: [
              "Otokratis",
              "Laissez-faire",
              "Transformasional",
              "Transaksional",
            ],
            correctAnswer: "Transformasional",
            points: 10,
          },
          {
            order: 5,
            text: "Cara paling efektif untuk meningkatkan ketahanan mental (resilience) di lingkungan kerja adalah...",
            options: [
              "Menghindari semua tekanan dan tantangan",
              "Membangun kebiasaan reflektif, mindfulness, dan dukungan sosial",
              "Bekerja tanpa istirahat agar terbiasa",
              "Memendam perasaan agar terlihat profesional",
            ],
            correctAnswer:
              "Membangun kebiasaan reflektif, mindfulness, dan dukungan sosial",
            points: 10,
          },
          {
            order: 6,
            text: "Manakah pernyataan yang paling tepat tentang perbedaan hard skill dan soft skill?",
            options: [
              "Hard skill bersifat teknis dan terukur, sedangkan soft skill bersifat interpersonal dan sulit diukur secara langsung",
              "Hard skill hanya dimiliki manajer, soft skill hanya untuk staf",
              "Soft skill lebih penting daripada hard skill di semua profesi",
              "Hard skill dan soft skill adalah istilah yang sama",
            ],
            correctAnswer:
              "Hard skill bersifat teknis dan terukur, sedangkan soft skill bersifat interpersonal dan sulit diukur secara langsung",
            points: 10,
          },
          {
            order: 7,
            text: "Faktor di bawah ini yang TIDAK secara langsung memengaruhi performa kognitif seseorang adalah...",
            options: [
              "Kualitas tidur",
              "Pola makan dan hidrasi",
              "Warna pakaian yang dikenakan",
              "Tingkat stres dan aktivitas fisik",
            ],
            correctAnswer: "Warna pakaian yang dikenakan",
            points: 10,
          },
          {
            order: 8,
            text: "Konsep neuroplasticity (neuroplastisitas) merujuk pada...",
            options: [
              "Kemampuan otak berubah dan membentuk koneksi baru sepanjang hidup",
              "Ukuran otak yang menyusut seiring usia",
              "Jumlah neuron yang tetap sejak lahir",
              "Kemampuan otak menyimpan data seperti hard disk",
            ],
            correctAnswer:
              "Kemampuan otak berubah dan membentuk koneksi baru sepanjang hidup",
            points: 10,
          },
          {
            order: 9,
            text: "Dalam pengembangan SDM, growth mindset paling tepat dicirikan oleh keyakinan bahwa...",
            options: [
              "Kemampuan adalah bakat tetap yang tidak bisa berubah",
              "Kegagalan adalah tanda seseorang tidak berbakat",
              "Kemampuan dapat dikembangkan melalui usaha, belajar, dan latihan",
              "Hanya orang ber-IQ tinggi yang bisa berkembang",
            ],
            correctAnswer:
              "Kemampuan dapat dikembangkan melalui usaha, belajar, dan latihan",
            points: 10,
          },
          {
            order: 10,
            text: "Gaya kerja seseorang yang lebih produktif saat berpikir mendalam, fokus pada satu tugas, dan butuh waktu sendiri untuk recharge umumnya disebut...",
            options: [
              "Ekstrovert dominan",
              "Introvert dengan deep work preference",
              "Ambivert reaktif",
              "Multitasker pasif",
            ],
            correctAnswer: "Introvert dengan deep work preference",
            points: 10,
          },
        ],
      },
    },
    include: { questions: true },
  });

  console.log(
    `Seeded quiz "${quiz.title}" with ${quiz.questions.length} questions`,
  );
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
