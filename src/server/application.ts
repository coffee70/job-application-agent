"use server";

import { db } from "@/lib/db";
import type { ApplicationContext } from "@/lib/types";

export async function getApplicationContext(): Promise<ApplicationContext | null> {
  const profile = await db.profile.findFirst();
  if (!profile) return null;

  const primaryResume = await db.resume.findFirst({
    where: { profileId: profile.id, isPrimary: true },
  });

  const answers = await db.userAnswer.findMany({
    where: { profileId: profile.id },
  });
  const answersMap: Record<string, string> = {};
  for (const a of answers) {
    answersMap[a.questionKey] = a.answer;
  }

  return {
    profile: {
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone ?? undefined,
      address: profile.address ?? undefined,
      customFields: (profile.customFields as Record<string, unknown>) ?? undefined,
    },
    resume: (primaryResume?.parsedData as ApplicationContext["resume"]) ?? undefined,
    answers: answersMap,
  };
}

export async function updateApplicationStatus(
  applicationId: string,
  status: string,
  companyName?: string,
  jobTitle?: string
) {
  await db.application.update({
    where: { id: applicationId },
    data: {
      status,
      companyName: companyName ?? undefined,
      jobTitle: jobTitle ?? undefined,
      ...(status === "submitted" ? { submittedAt: new Date() } : {}),
    },
  });
}
