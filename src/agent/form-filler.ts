import { HyperAgent } from "@hyperbrowser/agent";
import { UploadFileActionDefinition } from "./custom-actions";
import { db } from "@/lib/db";
import { setActiveAgent, removeActiveAgent } from "./agent-store";
import type { ApplicationContext } from "@/lib/types";
import path from "path";

const UPLOAD_DIR = process.env.UPLOAD_DIR ?? "./uploads";

async function getPrimaryResumePath(): Promise<string | null> {
  const profile = await db.profile.findFirst();
  if (!profile) return null;
  const resume = await db.resume.findFirst({
    where: { profileId: profile.id, isPrimary: true },
  });
  return resume ? path.resolve(resume.filePath) : null;
}

export async function runFormFill(
  applicationId: string,
  url: string,
  ctx: ApplicationContext,
  onEvent: (event: { type: string; data?: unknown }) => void
): Promise<{ success: boolean; error?: string }> {
  const primaryResumePath = await getPrimaryResumePath();

  const agent = new HyperAgent({
    llm: { provider: "openai", model: "gpt-4o" },
    customActions: [UploadFileActionDefinition],
    localConfig: {}, // HyperAgent LocalBrowserProvider defaults to headless: false (headed)
  });

  try {
    await agent.initBrowser();
    const page = await agent.newPage();
    await page.goto(url, { waitUntil: "load" });

    onEvent({ type: "status", data: { message: "Navigating to application..." } });

    const task = `Fill out this job application form with the following information. Use the exact values provided.
Profile: Name: ${ctx.profile.fullName}, Email: ${ctx.profile.email}, Phone: ${ctx.profile.phone || "N/A"}, Address: ${ctx.profile.address || "N/A"}
${ctx.resume ? `Resume data available for experience, education, skills.` : ""}
${Object.keys(ctx.answers).length > 0 ? `Additional answers: ${JSON.stringify(ctx.answers)}` : ""}
${primaryResumePath ? `When you find a resume/CV/cover letter file upload field, use the upload_file action with filePath: ${primaryResumePath} and targetDescription: "resume"` : ""}

Fill all text fields, dropdowns, and checkboxes. Do NOT click the final submit button yet - stop when the form is fully filled and ready for review.`;

    const result = await agent.executeTask(task, undefined, page);

    if (result.status === "completed") {
      await db.application.update({
        where: { id: applicationId },
        data: { status: "ready_for_review" },
      });
      setActiveAgent(applicationId, agent, page);
      onEvent({ type: "ready_for_review", data: { message: "Form filled. Review in browser and click Submit when ready." } });
      return { success: true };
    }
    await agent.closeAgent();
    return { success: false, error: result.output };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    onEvent({ type: "error", data: { message } });
    await agent.closeAgent();
    return { success: false, error: message };
  }
}

export async function performSubmit(
  applicationId: string
): Promise<{ success: boolean; error?: string }> {
  const { getActiveAgent, removeActiveAgent } = await import("./agent-store");
  const active = getActiveAgent(applicationId);
  if (!active) {
    return { success: false, error: "No active application. The browser may have been closed. Start a new application." };
  }

  const { agent, page } = active;
  try {
    const result = await agent.executeSingleAction(
      "Click the submit button to submit the application",
      page
    );

    if (result.status === "completed") {
      await db.application.update({
        where: { id: applicationId },
        data: { status: "submitted", submittedAt: new Date() },
      });
      return { success: true };
    }
    return { success: false, error: result.output };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  } finally {
    await agent.closeAgent();
    removeActiveAgent(applicationId);
  }
}
