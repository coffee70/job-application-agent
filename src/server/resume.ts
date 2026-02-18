"use server";

import { db } from "@/lib/db";
import { parseResume } from "@/lib/resume-parser";
import { revalidatePath } from "next/cache";
import path from "path";
import fs from "fs/promises";

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? "./uploads";

export async function getResumes() {
  const profile = await db.profile.findFirst();
  if (!profile) return [];
  return db.resume.findMany({
    where: { profileId: profile.id },
    orderBy: { uploadedAt: "desc" },
  });
}

export async function getPrimaryResume() {
  const profile = await db.profile.findFirst();
  if (!profile) return null;
  return db.resume.findFirst({
    where: { profileId: profile.id, isPrimary: true },
  });
}

export async function uploadResume(formData: FormData) {
  const file = formData.get("file") as File;
  if (!file) throw new Error("No file provided");

  let profile = await db.profile.findFirst();
  if (!profile) {
    throw new Error("Create a profile first before uploading a resume");
  }

  const ext = path.extname(file.name).toLowerCase();
  const allowed = [".pdf", ".doc", ".docx"];
  if (!allowed.includes(ext)) {
    throw new Error("Only PDF, DOC, and DOCX files are allowed");
  }

  const mimeTypes: Record<string, string> = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  };
  const mimeType = mimeTypes[ext] ?? "application/octet-stream";

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
  const filePath = path.join(UPLOAD_DIR, fileName);
  const bytes = await file.arrayBuffer();
  await fs.writeFile(filePath, Buffer.from(bytes));

  const existingPrimary = await db.resume.findFirst({
    where: { profileId: profile.id, isPrimary: true },
  });
  const isPrimary = !existingPrimary;

  const resume = await db.resume.create({
    data: {
      profileId: profile.id,
      filePath,
      fileName: file.name,
      mimeType,
      isPrimary,
    },
  });

  try {
    const parsedData = await parseResume(filePath, mimeType);
    await db.resume.update({
      where: { id: resume.id },
      data: { parsedData: parsedData as object },
    });
  } catch (err) {
    console.error("Resume parsing failed:", err);
  }

  revalidatePath("/");
  revalidatePath("/setup");
  return resume;
}

export async function setPrimaryResume(resumeId: string) {
  const profile = await db.profile.findFirst();
  if (!profile) throw new Error("No profile found");

  await db.resume.updateMany({
    where: { profileId: profile.id },
    data: { isPrimary: false },
  });
  await db.resume.update({
    where: { id: resumeId, profileId: profile.id },
    data: { isPrimary: true },
  });
  revalidatePath("/");
  revalidatePath("/setup");
}
