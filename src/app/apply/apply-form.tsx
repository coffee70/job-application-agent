"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export function ApplyForm({ isReady }: { isReady: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");
  const [readyForReview, setReadyForReview] = useState(false);

  async function handleStart() {
    if (!url.trim()) {
      toast.error("Enter a URL");
      return;
    }
    setLoading(true);
    setApplicationId(null);
    setStatus("Starting...");
    setReadyForReview(false);

    try {
      const res = await fetch(`/api/apply/stream?url=${encodeURIComponent(url.trim())}`);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to start");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error("No response body");

      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const event = JSON.parse(line.slice(6));
              if (event.type === "started") {
                setApplicationId(event.data?.applicationId ?? null);
              } else if (event.type === "status") {
                setStatus(event.data?.message ?? "");
              } else if (event.type === "ready_for_review") {
                setStatus(event.data?.message ?? "Ready for review");
                setReadyForReview(true);
                toast.success("Form filled! Review in the browser, then click Submit.");
              } else if (event.type === "error") {
                toast.error(event.data?.message ?? "Error");
              } else if (event.type === "done") {
                setLoading(false);
              }
            } catch {
              // ignore parse errors
            }
          }
        }
      }
      setLoading(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to start");
      setLoading(false);
    }
  }

  async function handleSubmit() {
    if (!applicationId) {
      toast.error("No active application");
      return;
    }
    try {
      const res = await fetch("/api/apply/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to submit");
      }
      toast.success("Application submitted!");
      setReadyForReview(false);
      setApplicationId(null);
      setStatus("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Job Application URL</CardTitle>
        <CardDescription>
          Enter the URL of the job application form. A browser will open and the agent will fill it.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="https://..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={!isReady || loading}
          />
          <Button onClick={handleStart} disabled={!isReady || loading}>
            {loading ? "Filling..." : "Start"}
          </Button>
        </div>

        {status && (
          <p className="text-sm text-muted-foreground">{status}</p>
        )}

        {readyForReview && applicationId && (
          <div className="rounded-md border border-primary/50 bg-primary/5 p-4">
            <p className="mb-2 text-sm font-medium">
              Review the form in the browser window. When ready, click below to submit.
            </p>
            <Button onClick={handleSubmit}>Submit Application</Button>
          </div>
        )}

        {!isReady && (
          <p className="text-sm text-muted-foreground">
            Complete setup first: add your profile and upload a resume.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
