import { getAnswers } from "@/server";

export const dynamic = "force-dynamic";
import { AnswersList } from "./answers-list";

export default async function AnswersPage() {
  const answers = await getAnswers();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Answered Questions</h1>
        <p className="mt-2 text-muted-foreground">
          Questions the agent asked during applications. Edit answers here—they will be reused on
          future applications.
        </p>
      </div>

      <AnswersList answers={answers} />
    </div>
  );
}
