import crypto from "crypto";
import fs from "fs";
import path from "path";

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID?.trim() &&
      process.env.R2_ACCESS_KEY_ID?.trim() &&
      process.env.R2_SECRET_ACCESS_KEY?.trim() &&
      process.env.R2_BUCKET_NAME?.trim() &&
      process.env.R2_PUBLIC_URL?.trim()
  );
}

export function getAudioStorageProvider(): "supabase" | "r2" | "local" {
  if (isSupabaseStorageConfigured()) return "supabase";
  if (isR2Configured()) return "r2";
  return "local";
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

async function uploadToSupabaseStorage(params: {
  key: string;
  buffer: Buffer;
  contentType: string;
}): Promise<string> {
  const rawUrl = process.env.SUPABASE_URL!.trim();
  // Always use the origin (e.g. https://xxxx.supabase.co) even if user pasted the /rest/v1 Data API URL
  const baseUrl = new URL(rawUrl).origin;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const bucket = process.env.SUPABASE_AUDIO_BUCKET?.trim() || "audio";

  const uploadUrl = `${baseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${params.key}`;
  const isLegacyJwt = serviceKey.split(".").length === 3;
  const headers: Record<string, string> = {
    apikey: serviceKey,
    "Content-Type": params.contentType,
    "x-upsert": "true",
  };
  if (isLegacyJwt) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }

  const res = await fetch(uploadUrl, {
    method: "POST",
    headers,
    body: new Uint8Array(params.buffer),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `Upload ke Supabase Storage (bucket "${bucket}") gagal (${res.status}): ${errText.slice(0, 200)}`
    );
  }

  return `${baseUrl}/storage/v1/object/public/${bucket}/${params.key}`;
}

async function uploadToR2(params: {
  key: string;
  buffer: Buffer;
  contentType: string;
}): Promise<string> {
  const accountId = process.env.R2_ACCOUNT_ID!.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID!.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY!.trim();
  const bucket = process.env.R2_BUCKET_NAME!.trim();
  const publicBase = process.env.R2_PUBLIC_URL!.trim().replace(/\/$/, "");

  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${bucket}/${params.key}`;
  const region = "auto";
  const service = "s3";

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(params.buffer);

  const canonicalHeaders =
    `content-type:${params.contentType}\n` +
    `host:${host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${amzDate}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";

  const canonicalRequest = [
    "PUT",
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = crypto
    .createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  const authorization =
    `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(`https://${host}${canonicalUri}`, {
    method: "PUT",
    headers: {
      "Content-Type": params.contentType,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
      Authorization: authorization,
    },
    body: new Uint8Array(params.buffer),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Upload ke Cloudflare R2 gagal (${res.status}): ${errText}`);
  }

  return `${publicBase}/${params.key}`;
}

export async function saveAudioBuffer(params: {
  buffer: Buffer;
  contentType: string;
  extension: string;
  prefix?: string;
  fixedFilename?: string;
}): Promise<{
  url: string;
  storage: "supabase" | "r2" | "local";
  key: string;
}> {
  const safePrefix = (params.prefix || "audio").replace(/[^a-z0-9_-]/gi, "");
  const filename =
    params.fixedFilename ||
    `${safePrefix}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${params.extension}`;
  const key = `audio/${filename}`;

  if (isSupabaseStorageConfigured()) {
    const url = await uploadToSupabaseStorage({
      key,
      buffer: params.buffer,
      contentType: params.contentType,
    });
    return { url, storage: "supabase", key };
  }

  if (isR2Configured()) {
    const url = await uploadToR2({
      key,
      buffer: params.buffer,
      contentType: params.contentType,
    });
    return { url, storage: "r2", key };
  }

  const localDir = path.join(process.cwd(), "public", "uploads", "audio");
  if (!fs.existsSync(localDir)) {
    fs.mkdirSync(localDir, { recursive: true });
  }
  fs.writeFileSync(path.join(localDir, filename), params.buffer);

  return {
    url: `/uploads/audio/${filename}`,
    storage: "local",
    key,
  };
}
