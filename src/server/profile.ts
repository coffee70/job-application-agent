"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";

export async function getProfile() {
  const profile = await db.profile.findFirst();
  return profile;
}

export async function saveProfile(formData: {
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  customFields?: Record<string, unknown>;
}) {
  const existing = await db.profile.findFirst();
  if (existing) {
    await db.profile.update({
      where: { id: existing.id },
      data: {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone ?? null,
        address: formData.address ?? null,
        customFields: (formData.customFields as Prisma.InputJsonValue) ?? undefined,
      },
    });
  } else {
    await db.profile.create({
      data: {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone ?? null,
        address: formData.address ?? null,
        customFields: (formData.customFields as Prisma.InputJsonValue) ?? undefined,
      },
    });
  }
  revalidatePath("/");
  revalidatePath("/setup");
}
