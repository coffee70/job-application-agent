import { getApplications } from "@/server";

export const dynamic = "force-dynamic";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default async function ApplicationsPage() {
  const applications = await getApplications();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Application History</h1>
        <p className="mt-2 text-muted-foreground">
          Track all job applications filled by the agent.
        </p>
      </div>

      {applications.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No applications yet. Start one from the Apply page.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-4">
          {applications.map((app) => (
            <li key={app.id}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">
                    {app.companyName || app.jobTitle || "Job Application"}
                  </CardTitle>
                  <CardDescription>
                    {app.companyName && app.jobTitle && `${app.companyName} - ${app.jobTitle}`}
                    {!app.companyName && !app.jobTitle && app.url}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm">
                    <span className="font-medium">Status:</span>{" "}
                    <span className="capitalize">{app.status.replace(/_/g, " ")}</span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(app.createdAt).toLocaleDateString()}
                    {app.submittedAt && (
                      <> · Submitted {new Date(app.submittedAt).toLocaleDateString()}</>
                    )}
                  </p>
                  <Link
                    href={app.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline"
                  >
                    View application
                  </Link>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
