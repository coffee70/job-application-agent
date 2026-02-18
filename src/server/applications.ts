"use server";

import { db } from "@/lib/db";

export async function getApplications() {
  const profile = await db.profile.findFirst();
  if (!profile) return [];
  return db.application.findMany({
    where: { profileId: profile.id },
    orderBy: { createdAt: "desc" },
  });
}
