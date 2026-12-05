#!/usr/bin/env bun
import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseDiplomaticTranscription } from "../src/codices/parse-diplomatic-transcription/index.ts";
import type { CodexSiglum, ManuscriptLineRecord } from "../src/codices/parse-diplomatic-transcription/index.ts";
import {
  initManuscriptsDatabase,
  insertManuscriptLines,
  seedManuscriptsMetadata
} from "./codices-ingestion.service.ts";

export { initManuscriptsDatabase, insertManuscriptLines, seedManuscriptsMetadata };

const __dirname = dirname(fileURLToPath(import.meta.url));
const MANUSCRIPTS_DIR = join(__dirname, "..", "data", "manuscripts");
const RAW_DIR = join(MANUSCRIPTS_DIR, "raw");
const DB_PATH = process.env.MANUSCRIPTS_DB_PATH || join(MANUSCRIPTS_DIR, "manuscripts.db");

export const CODEX_URLS: Record<CodexSiglum, { readonly name: string; readonly ga: string; readonly url: string }> = {
  sinaiticus: {
    name: "Codex Sinaiticus",
    ga: "01",
    url: "https://raw.githubusercontent.com/CenterForNewTestamentRestoration/manuscripts/master/raw/01_Sinaiticus.txt"
  },
  alexandrinus: {
    name: "Codex Alexandrinus",
    ga: "02",
    url: "https://raw.githubusercontent.com/CenterForNewTestamentRestoration/manuscripts/master/raw/02_Alexandrinus.txt"
  },
  vaticanus: {
    name: "Codex Vaticanus",
    ga: "03",
    url: "https://raw.githubusercontent.com/CenterForNewTestamentRestoration/manuscripts/master/raw/03_Vaticanus.txt"
  }
};

export async function downloadAndIngestManuscripts(): Promise<void> {
  if (!existsSync(RAW_DIR)) mkdirSync(RAW_DIR, { recursive: true });

  const db = new Database(DB_PATH);
  initManuscriptsDatabase(db);
  seedManuscriptsMetadata(db);

  for (const [codexId, meta] of Object.entries(CODEX_URLS) as [CodexSiglum, typeof CODEX_URLS[CodexSiglum]][]) {
    const rawFilePath = join(RAW_DIR, `${codexId}.txt`);
    console.log(`[Codex Ingestion] Downloading ${meta.name} (${meta.ga}) from ${meta.url}...`);

    try {
      const resp = await fetch(meta.url);
      if (!resp.ok) {
        console.warn(`[Codex Ingestion] Failed to fetch ${meta.url} (${resp.status} ${resp.statusText})`);
        continue;
      }
      const text = await resp.text();
      writeFileSync(rawFilePath, text, "utf-8");

      const records = parseDiplomaticTranscription(codexId, text);
      db.run("DELETE FROM manuscript_lines WHERE codex_id = ?", [codexId]);
      insertManuscriptLines(db, records);
      console.log(`[Codex Ingestion] Successfully indexed ${records.length} lines for ${meta.name}.`);
    } catch (err) {
      console.error(`[Codex Ingestion] Error processing ${codexId}:`, err);
    }
  }

  db.close();
}

if (import.meta.main) {
  downloadAndIngestManuscripts()
    .then(() => console.log("[Codex Ingestion] Complete."))
    .catch(console.error);
}
