import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getStorageMode, store } from "@/lib/store";
import { getAvailableTtsProviders } from "@/lib/tts";
import { getAudioStorageProvider } from "@/lib/audio-storage";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/login");

  const [data, missingAudio] = await Promise.all([
    store.getAdminOverview(),
    store.getMissingAudioItems(),
  ]);
  const tts = getAvailableTtsProviders();

  return (
    <AdminDashboardClient
      initialData={data}
      initialMissingAudio={missingAudio}
      adminName={session.name}
      storageMode={getStorageMode()}
      audioCapabilities={{
        gemini: tts.gemini,
        elevenlabs: tts.elevenlabs,
        storage: getAudioStorageProvider(),
      }}
    />
  );
}
