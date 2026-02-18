"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import type { Resume } from "@prisma/client";

interface ResumeUploadProps {
  resumes: Resume[];
  uploadResume: (formData: FormData) => Promise<Resume>;
  setPrimaryResume: (id: string) => Promise<void>;
}

export function ResumeUpload({ resumes, uploadResume, setPrimaryResume }: ResumeUploadProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setLoading(true);
    try {
      await uploadResume(formData);
      toast.success("Resume uploaded");
      form.reset();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to upload");
    } finally {
      setLoading(false);
    }
  }

  async function handleSetPrimary(id: string) {
    try {
      await setPrimaryResume(id);
      toast.success("Primary resume updated");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resume</CardTitle>
        <CardDescription>Upload PDF or DOC/DOCX. Mark one as primary for applications.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleUpload} className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[200px]">
            <input
              type="file"
              name="file"
              accept=".pdf,.doc,.docx"
              className="block w-full text-sm text-muted-foreground file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-4 file:py-2 file:text-primary-foreground"
              required={resumes.length === 0}
            />
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Uploading..." : "Upload"}
          </Button>
        </form>

        {resumes.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Uploaded resumes</p>
            <ul className="space-y-2">
              {resumes.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center justify-between rounded-md border px-3 py-2"
                >
                  <span className="text-sm">
                    {r.fileName}
                    {r.isPrimary && (
                      <span className="ml-2 text-xs text-muted-foreground">(primary)</span>
                    )}
                  </span>
                  {!r.isPrimary && (
                    <Button variant="outline" size="sm" onClick={() => handleSetPrimary(r.id)}>
                      Set as primary
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
