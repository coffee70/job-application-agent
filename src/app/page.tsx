import Link from "next/link";

export const dynamic = "force-dynamic";
import { getProfile, getPrimaryResume } from "@/server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function HomePage() {
  const [profile, primaryResume] = await Promise.all([getProfile(), getPrimaryResume()]);
  const isSetupComplete = !!profile && !!primaryResume;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Job Application Agent</h1>
        <p className="mt-2 text-muted-foreground">
          Automate job applications with AI. Set up your profile and resume, then paste a job URL to
          fill applications automatically.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Setup</CardTitle>
            <CardDescription>
              {isSetupComplete
                ? "Profile and resume configured"
                : "Add your profile and upload a resume"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/setup">{isSetupComplete ? "Edit Setup" : "Complete Setup"}</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Apply</CardTitle>
            <CardDescription>
              Paste a job application URL and let the agent fill the form
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant={isSetupComplete ? "default" : "secondary"} disabled={!isSetupComplete}>
              <Link href="/apply">Start Application</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {!isSetupComplete && (
        <p className="text-sm text-muted-foreground">
          Complete setup first: add your profile and upload a resume (PDF or DOC/DOCX).
        </p>
      )}
    </div>
  );
}
