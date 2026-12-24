import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { store } from "@/lib/store";
import { StudentShell } from "@/components/app/StudentShell";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const summary = await store.getStudentShellSummary(session.userId);

  return (
    <StudentShell
      session={session}
      streakCount={summary.streakCount}
      dueReviewCount={summary.dueReviewCount}
      overallPercent={summary.overallPercent}
    >
      {children}
    </StudentShell>
  );
}
