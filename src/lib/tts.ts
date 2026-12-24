export type TtsProvider = "gemini" | "elevenlabs";

export function getAvailableTtsProviders() {
  return {
    gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
    elevenlabs: Boolean(process.env.ELEVENLABS_API_KEY?.trim()),
  };
}

/**
 * Wraps raw signed 16-bit little-endian mono PCM (e.g. from Gemini TTS 24kHz)
 * into a standard RIFF/WAV buffer playable natively in all browsers.
 */
function wrapPcmAsWav(pcm: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const bitsPerSample = 16;
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);

  return Buffer.concat([header, pcm]);
}

async function generateWithGemini(
  text: string,
  voiceName = "Kore"
): Promise<{ buffer: Buffer; contentType: string; extension: string }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY belum diisi di .env. Ambil API key gratis di Google AI Studio (aistudio.google.com)."
    );
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `Read the following Japanese sentence clearly at a natural JLPT N5 listening pace:\n${text}`,
            },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName,
            },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini TTS gagal (${res.status}): ${errText.slice(0, 200)}`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: { mimeType?: string; data?: string };
        }>;
      };
    }>;
  };

  const inline = json.candidates?.[0]?.content?.parts?.find(
    (p) => p.inlineData?.data
  )?.inlineData;

  if (!inline?.data) {
    throw new Error("Gemini TTS tidak mengembalikan data audio.");
  }

  const rawBuf = Buffer.from(inline.data, "base64");
  const mime = (inline.mimeType || "audio/L16;codec=pcm;rate=24000").toLowerCase();

  if (mime.includes("pcm") || mime.includes("l16")) {
    const rateMatch = mime.match(/rate=(\d+)/);
    const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
    return {
      buffer: wrapPcmAsWav(rawBuf, sampleRate, 1),
      contentType: "audio/wav",
      extension: "wav",
    };
  }

  if (mime.includes("mpeg") || mime.includes("mp3")) {
    return { buffer: rawBuf, contentType: "audio/mpeg", extension: "mp3" };
  }

  return { buffer: rawBuf, contentType: "audio/wav", extension: "wav" };
}

async function generateWithElevenLabs(
  text: string,
  voiceId?: string
): Promise<{ buffer: Buffer; contentType: string; extension: string }> {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("ELEVENLABS_API_KEY belum diisi di .env.");
  }

  const targetVoice =
    voiceId?.trim() ||
    process.env.ELEVENLABS_VOICE_ID?.trim() ||
    "EXAVITQu4vr4xnSDxMaL";

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(targetVoice)}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.55,
          similarity_boost: 0.75,
        },
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `ElevenLabs TTS gagal (${res.status}): ${errText.slice(0, 200)}`
    );
  }

  const arrBuf = await res.arrayBuffer();
  return {
    buffer: Buffer.from(arrBuf),
    contentType: "audio/mpeg",
    extension: "mp3",
  };
}

export async function generateJapaneseAudio(params: {
  text: string;
  provider: TtsProvider;
  voiceName?: string;
}) {
  if (params.provider === "elevenlabs") {
    return generateWithElevenLabs(params.text, params.voiceName);
  }
  return generateWithGemini(params.text, params.voiceName || "Kore");
}
