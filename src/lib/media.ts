/**
 * Media integration helpers for YouTube Embed (primary, free, 4G adaptive)
 * and audio URLs (Supabase Storage / Cloudflare R2 / local).
 */

export function parseYouTubeVideoId(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Reject our old demo placeholder strings
  if (trimmed.startsWith("demo-")) return null;

  // Direct 11-char YouTube ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const vParam = url.searchParams.get("v");
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;

      const parts = url.pathname.split("/").filter(Boolean);
      // /embed/ID, /shorts/ID, /live/ID
      if (
        parts.length >= 2 &&
        ["embed", "shorts", "live"].includes(parts[0]) &&
        /^[a-zA-Z0-9_-]{11}$/.test(parts[1])
      ) {
        return parts[1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function getYouTubeEmbedUrl(
  videoInput?: string | null,
  startSec = 0
): { videoId: string | null; embedUrl: string | null } {
  const videoId = parseYouTubeVideoId(videoInput);
  if (!videoId) return { videoId: null, embedUrl: null };
  const start = Math.max(0, Math.floor(startSec));
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&enablejsapi=1${start > 0 ? `&start=${start}` : ""}`;
  return { videoId, embedUrl };
}

export function getR2AudioUrl(audioKey?: string | null): string | null {
  if (!audioKey) return null;
  if (
    audioKey.startsWith("http://") ||
    audioKey.startsWith("https://") ||
    audioKey.startsWith("/")
  ) {
    return audioKey;
  }
  const publicBase =
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL || process.env.R2_PUBLIC_URL;
  if (!publicBase) return null;
  return `${publicBase.replace(/\/$/, "")}/${audioKey.replace(/^\//, "")}`;
}
