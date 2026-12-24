import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { loadLocalEnv } from "./env.ts";
import * as schema from "./schema.ts";
import { createInitialSeedData } from "./seed-data.ts";

loadLocalEnv();

async function seed() {
  const connectionString = process.env.DATABASE_URL?.trim();

  if (!connectionString) {
    console.log(
      "DATABASE_URL belum diisi di .env / .env.local. Mode demo lokal (.data/lpk-db.json) aktif otomatis."
    );
    return;
  }

  const client = postgres(connectionString, { max: 1, prepare: false });
  const db = drizzle(client, { schema });

  const data = createInitialSeedData();
  console.log("Seeding PostgreSQL database via Drizzle ORM...");

  for (const c of data.cohorts) {
    await db
      .insert(schema.cohorts)
      .values({ ...c, startDate: new Date(c.startDate) })
      .onConflictDoNothing();
  }
  for (const u of data.users) {
    await db
      .insert(schema.users)
      .values({
        ...u,
        lastActiveAt: new Date(u.lastActiveAt),
        createdAt: new Date(u.createdAt),
      })
      .onConflictDoNothing();
  }
  for (const lv of data.levels) {
    await db.insert(schema.levels).values(lv).onConflictDoNothing();
  }
  for (const ch of data.chapters) {
    await db.insert(schema.chapters).values(ch).onConflictDoNothing();
  }
  for (const les of data.lessons) {
    await db.insert(schema.lessons).values(les).onConflictDoNothing();
  }
  for (const q of data.questions) {
    await db.insert(schema.questions).values(q).onConflictDoNothing();
  }
  for (const lp of data.lessonProgress) {
    await db
      .insert(schema.lessonProgress)
      .values({ ...lp, updatedAt: new Date(lp.updatedAt) })
      .onConflictDoNothing();
  }
  for (const att of data.examAttempts) {
    await db
      .insert(schema.examAttempts)
      .values({
        ...att,
        startedAt: new Date(att.startedAt),
        expiresAt: new Date(att.expiresAt),
        submittedAt: att.submittedAt ? new Date(att.submittedAt) : null,
      })
      .onConflictDoNothing();
  }
  for (const rev of data.reviewItems) {
    await db
      .insert(schema.reviewItems)
      .values({
        ...rev,
        nextReviewAt: new Date(rev.nextReviewAt),
        lastReviewedAt: rev.lastReviewedAt ? new Date(rev.lastReviewedAt) : null,
      })
      .onConflictDoNothing();
  }
  for (const ann of data.announcements) {
    await db
      .insert(schema.announcements)
      .values({ ...ann, createdAt: new Date(ann.createdAt) })
      .onConflictDoNothing();
  }

  await client.end();
  console.log("Seeding PostgreSQL selesai! Semua data awal berhasil masuk.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
