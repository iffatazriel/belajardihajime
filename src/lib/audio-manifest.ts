import manifestData from "@/data/audio-manifest.json";

const manifest = manifestData as Record<string, string>;

/**
 * Converts a single Katakana character (ア-ン) to its Hiragana equivalent (あ-ん)
 * so both scripts share the exact same 71 pronunciation MP3 files.
 */
export function normalizeAudioKey(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length === 1) {
    const code = trimmed.charCodeAt(0);
    if (code >= 0x30a1 && code <= 0x30f6) {
      return String.fromCharCode(code - 0x60);
    }
  }
  return trimmed;
}

export function resolveManifestAudioUrl(text?: string | null): string | null {
  if (!text) return null;
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (manifest[trimmed]) return manifest[trimmed];
  const normalized = normalizeAudioKey(trimmed);
  return manifest[normalized] || null;
}
