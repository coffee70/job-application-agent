"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { updateAnswer } from "@/server";
import type { UserAnswer } from "@prisma/client";

interface AnswersListProps {
  answers: UserAnswer[];
}

export function AnswersList({ answers }: AnswersListProps) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  async function handleUpdate(id: string) {
    try {
      await updateAnswer(id, editValue);
      toast.success("Answer updated");
      setEditingId(null);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  }

  if (answers.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No answered questions yet. Answers will appear here when the agent asks questions during
          applications.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Answers</CardTitle>
        <CardDescription>Click Edit to update an answer</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {answers.map((a) => (
            <li key={a.id} className="rounded-md border p-4">
              <p className="text-sm font-medium text-muted-foreground">{a.questionText}</p>
              {editingId === a.id ? (
                <div className="mt-2 flex gap-2">
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    placeholder="Your answer"
                  />
                  <Button size="sm" onClick={() => handleUpdate(a.id)}>
                    Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <div className="mt-2 flex items-center justify-between">
                  <p className="font-medium">{a.answer}</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditingId(a.id);
                      setEditValue(a.answer);
                    }}
                  >
                    Edit
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
