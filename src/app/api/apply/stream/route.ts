import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getApplicationContext } from "@/server/application";
import { runFormFill } from "@/agent/form-filler";

export const maxDuration = 300;

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");
  if (!url) {
    return new Response("Missing url parameter", { status: 400 });
  }

  const profile = await db.profile.findFirst();
  if (!profile) {
    return new Response("No profile. Complete setup first.", { status: 400 });
  }

  const ctx = await getApplicationContext();
  if (!ctx) {
    return new Response("No application context", { status: 400 });
  }

  const application = await db.application.create({
    data: {
      profileId: profile.id,
      url,
      status: "filling",
    },
  });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      function send(event: { type: string; data?: unknown }) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      }

      send({ type: "started", data: { applicationId: application.id } });

      try {
        const result = await runFormFill(application.id, url, ctx, send);
        if (result.error) {
          send({ type: "error", data: { message: result.error } });
        }
        send({ type: "done", data: { success: result.success } });
      } catch (err) {
        send({ type: "error", data: { message: err instanceof Error ? err.message : String(err) } });
        send({ type: "done", data: { success: false } });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
