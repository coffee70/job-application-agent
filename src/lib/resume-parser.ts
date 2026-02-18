import fs from "fs/promises";
import path from "path";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import OpenAI from "openai";
import type { ParsedResume } from "./types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function extractTextFromPdf(filePath: string): Promise<string> {
  const data = await fs.readFile(filePath);
  const parser = new PDFParse({ data: new Uint8Array(data) });
  try {
    const result = await parser.getText();
    await parser.destroy();
    return result.text ?? "";
  } catch {
    await parser.destroy();
    throw new Error("Failed to extract text from PDF");
  }
}

async function extractTextFromDocx(filePath: string): Promise<string> {
  const data = await fs.readFile(filePath);
  const result = await mammoth.extractRawText({ buffer: data });
  return result.value;
}

export async function parseResume(
  filePath: string,
  mimeType: string
): Promise<ParsedResume> {
  let rawText: string;
  const ext = path.extname(filePath).toLowerCase();

  if (ext === ".pdf" || mimeType === "application/pdf") {
    rawText = await extractTextFromPdf(filePath);
  } else if (
    [".doc", ".docx"].includes(ext) ||
    mimeType.includes("word") ||
    mimeType.includes("document")
  ) {
    rawText = await extractTextFromDocx(filePath);
  } else {
    throw new Error(`Unsupported file type: ${ext}`);
  }

  if (!rawText?.trim()) {
    return {};
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `Extract structured data from this resume text. Return valid JSON with: fullName, email, phone, address, experience (array of {company, title, startDate, endDate, description}), education (array of {institution, degree, field, startDate, endDate}), skills (array of strings). Omit fields you cannot find.`,
      },
      { role: "user", content: rawText },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) return {};
  try {
    return JSON.parse(content) as ParsedResume;
  } catch {
    return {};
  }
}
