import { getProfile, getPrimaryResume } from "@/server";

export const dynamic = "force-dynamic";
import { ApplyForm } from "./apply-form";

export default async function ApplyPage() {
  const [profile, primaryResume] = await Promise.all([getProfile(), getPrimaryResume()]);
  const isReady = !!profile && !!primaryResume;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Apply</h1>
        <p className="mt-2 text-muted-foreground">
          Paste a job application URL. The agent will open a browser, fill the form with your
          profile and resume, and pause for your review before submitting.
        </p>
      </div>

      <ApplyForm isReady={isReady} />
    </div>
  );
}
