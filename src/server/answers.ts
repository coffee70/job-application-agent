"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

function normalizeQuestionKey(questionText: string): string {
  return questionText
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 80) || "unknown";
}

export async function getAnswers() {
  const profile = await db.profile.findFirst();
  if (!profile) return [];
  return db.userAnswer.findMany({
    where: { profileId: profile.id },
    orderBy: { answeredAt: "desc" },
  });
}

export async function submitAnswer(questionKey: string, questionText: string, answer: string) {
  const profile = await db.profile.findFirst();
  if (!profile) throw new Error("No profile found");

  const key = normalizeQuestionKey(questionKey) || questionKey;

  await db.userAnswer.upsert({
    where: {
      profileId_questionKey: { profileId: profile.id, questionKey: key },
    },
    create: {
      profileId: profile.id,
      questionKey: key,
      questionText,
      answer,
    },
    update: { answer, questionText },
  });
  revalidatePath("/");
  revalidatePath("/answers");
}

export async function updateAnswer(id: string, answer: string) {
  const profile = await db.profile.findFirst();
  if (!profile) throw new Error("No profile found");

  await db.userAnswer.update({
    where: { id, profileId: profile.id },
    data: { answer },
  });
  revalidatePath("/");
  revalidatePath("/answers");
}
