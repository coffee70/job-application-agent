import { NextRequest } from "next/server";
import { performSubmit } from "@/agent/form-filler";

export async function POST(request: NextRequest) {
  let body: { applicationId?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { applicationId } = body;
  if (!applicationId) {
    return Response.json({ error: "Missing applicationId" }, { status: 400 });
  }

  const result = await performSubmit(applicationId);
  if (result.success) {
    return Response.json({ success: true, message: "Application submitted" });
  }
  return Response.json({ error: result.error }, { status: 400 });
}
