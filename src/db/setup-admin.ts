import { loadLocalEnv } from "./env.ts";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import postgres from "postgres";

loadLocalEnv();

const DEMO_EMAILS = [
  "admin@lpk.id",
  "peserta@lpk.id",
  "baru@lpk.id",
  "tertinggal@lpk.id",
  "dewi@lpk.id",
];
const DEV_FALLBACK_SECRET =
  "nihongo-lpk-dev-secret-key-change-in-production-32chars";

async function main() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL belum diisi di .env");
    process.exit(1);
  }

  const sql = postgres(databaseUrl, {
    max: 1,
    prepare: false,
    fetch_types: false,
    connect_timeout: 15,
  });

  const rl = createInterface({ input, output });

  try {
    console.log("\n=== Hajime Production Admin & Security Setup ===\n");

    // 1. Cek status AUTH_SECRET (tanpa menampilkan isinya)
    const currentSecret = process.env.AUTH_SECRET?.trim() || "";
    if (
      !currentSecret ||
      currentSecret.length < 32 ||
      currentSecret === DEV_FALLBACK_SECRET
    ) {
      const suggested = crypto.randomBytes(48).toString("base64url");
      console.log(
        "[!] PERINGATAN: AUTH_SECRET di .env masih default/kurang dari 32 karakter."
      );
      console.log(
        "    Salin secret acak berikut untuk .env dan Vercel Environment Variables:"
      );
      console.log(`    AUTH_SECRET=${suggested}\n`);
    } else {
      console.log(
        `[OK] AUTH_SECRET di .env sudah aman (${currentSecret.length} karakter, bukan default).\n`
      );
    }

    // 2. Tampilkan daftar akun admin & demo yang ada di database
    const existingUsers = await sql<
      { id: string; email: string; name: string; role: string }[]
    >`
      SELECT id, email, name, role
      FROM users
      ORDER BY role ASC, created_at ASC
    `;

    console.log("Akun saat ini di Supabase:");
    for (const u of existingUsers) {
      const tag = DEMO_EMAILS.includes(u.email.toLowerCase()) ? " [DEMO]" : "";
      console.log(`  - ${u.email} (${u.name}) — role: ${u.role}${tag}`);
    }
    console.log("");

    // 3. Input email admin pribadi
    const rawEmail = (
      await rl.question(
        "Email admin pribadi kamu (boleh email yang sudah pernah login Google / daftar): "
      )
    )
      .trim()
      .toLowerCase();

    if (!rawEmail || !rawEmail.includes("@")) {
      console.log("Dibatalkan: format email tidak valid.");
      return;
    }

    const found = existingUsers.find(
      (u) => u.email.toLowerCase() === rawEmail
    );

    if (found) {
      console.log(
        `\nAkun ditemukan: ${found.email} (${found.name}, role saat ini: ${found.role}).`
      );
      const newPass = (
        await rl.question(
          "Kata sandi baru (minimal 10 karakter, atau tekan Enter untuk mempertahankan sandi saat ini): "
        )
      ).trim();

      if (newPass && newPass.length < 10) {
        console.log("Dibatalkan: kata sandi minimal 10 karakter.");
        return;
      }

      if (newPass) {
        const hash = await bcrypt.hash(newPass, 12);
        await sql`
          UPDATE users
          SET role = 'admin', password_hash = ${hash}
          WHERE id = ${found.id}
        `;
        console.log(
          `[OK] ${found.email} sekarang menjadi ADMIN dan kata sandinya diperbarui.`
        );
      } else {
        await sql`
          UPDATE users
          SET role = 'admin'
          WHERE id = ${found.id}
        `;
        console.log(`[OK] ${found.email} sekarang dipromosikan menjadi ADMIN.`);
      }
    } else {
      const name =
        (await rl.question("Nama tampilan admin (misal: Admin Hajime): ")).trim() ||
        "Admin Hajime";
      const password = (
        await rl.question("Kata sandi admin baru (minimal 10 karakter): ")
      ).trim();

      if (password.length < 10) {
        console.log("Dibatalkan: kata sandi admin minimal 10 karakter.");
        return;
      }

      const id = `usr-admin-${crypto.randomBytes(6).toString("hex")}`;
      const hash = await bcrypt.hash(password, 12);

      await sql`
        INSERT INTO users (
          id, name, email, password_hash, role,
          current_level_id, placement_done, daily_target_minutes,
          streak_count, last_active_at, created_at
        ) VALUES (
          ${id}, ${name}, ${rawEmail}, ${hash}, 'admin',
          'level-n5', true, 60,
          0, NOW(), NOW()
        )
      `;
      console.log(`[OK] Akun ADMIN baru dibuat: ${rawEmail} (${name}).`);
    }

    // 4. Tawarkan hapus akun demo bawaan (kecuali jika emailnya sama dengan admin baru)
    const removableDemos = existingUsers.filter(
      (u) =>
        DEMO_EMAILS.includes(u.email.toLowerCase()) &&
        u.email.toLowerCase() !== rawEmail
    );

    if (removableDemos.length > 0) {
      console.log("\nAkun demo bawaan yang ditemukan:");
      for (const d of removableDemos) {
        console.log(`  - ${d.email} (${d.role})`);
      }
      const confirmDelete = (
        await rl.question("Hapus semua akun demo bawaan ini sekarang? (y/N): ")
      )
        .trim()
        .toLowerCase();

      if (confirmDelete === "y" || confirmDelete === "yes") {
        for (const d of removableDemos) {
          await sql`DELETE FROM users WHERE id = ${d.id}`;
          console.log(`  [DELETED] ${d.email}`);
        }
        console.log("[OK] Semua akun demo bawaan sudah dihapus dari Supabase.");
      } else {
        console.log("Akun demo dipertahankan untuk sementara.");
      }
    } else {
      console.log("\n[OK] Tidak ada akun demo bawaan yang tersisa.");
    }

    console.log("\nSelesai! Kamu siap login sebagai admin dan deploy ke Vercel.\n");
  } finally {
    rl.close();
    await sql.end();
  }
}

main().catch((err) => {
  console.error("Gagal menjalankan setup admin:", err);
  process.exit(1);
});
