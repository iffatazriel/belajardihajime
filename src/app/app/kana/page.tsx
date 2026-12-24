import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { KanaStudio } from "@/components/app/KanaStudio";

export const dynamic = "force-dynamic";

export default async function KanaPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return <KanaStudio />;
}
