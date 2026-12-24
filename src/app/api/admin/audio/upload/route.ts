import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { saveAudioBuffer } from "@/lib/audio-storage";

const ALLOWED_EXTENSIONS = new Set(["mp3", "wav", "ogg", "webm", "m4a"]);

const EXT_TO_CONTENT_TYPE: Record<string, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  webm: "audio/webm",
  m4a: "audio/mp4",
};

const ALLOWED_TYPES: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
};

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File audio belum dipilih." },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 10 MB." },
        { status: 400 }
      );
    }

    const extFromName = file.name.split(".").pop()?.toLowerCase() || "";
    const extension =
      ALLOWED_TYPES[file.type] ||
      (ALLOWED_EXTENSIONS.has(extFromName) ? extFromName : "");

    if (!extension) {
      return NextResponse.json(
        {
          error:
            "Format file tidak didukung. Gunakan file audio MP3, WAV, OGG, WEBM, atau M4A.",
        },
        { status: 400 }
      );
    }

    const contentType =
      file.type && ALLOWED_TYPES[file.type]
        ? file.type
        : EXT_TO_CONTENT_TYPE[extension] || "audio/mpeg";

    const buffer = Buffer.from(await file.arrayBuffer());
    const saved = await saveAudioBuffer({
      buffer,
      contentType,
      extension,
      prefix: "upload",
    });

    return NextResponse.json({
      ok: true,
      url: saved.url,
      storage: saved.storage,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Gagal mengunggah audio.",
      },
      { status: 500 }
    );
  }
}
