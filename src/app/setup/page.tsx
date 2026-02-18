import { getProfile, getResumes, saveProfile, uploadResume, setPrimaryResume } from "@/server";

export const dynamic = "force-dynamic";
import { SetupForm } from "./setup-form";
import { ResumeUpload } from "./resume-upload";

export default async function SetupPage() {
  const [profile, resumes] = await Promise.all([getProfile(), getResumes()]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Setup</h1>
        <p className="mt-2 text-muted-foreground">
          Add your profile information and upload your resume. The agent will use this data to fill
          job applications.
        </p>
      </div>

      <SetupForm profile={profile} saveProfile={saveProfile} />
      <ResumeUpload resumes={resumes} uploadResume={uploadResume} setPrimaryResume={setPrimaryResume} />
    </div>
  );
}
