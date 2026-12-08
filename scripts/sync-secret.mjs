// Dijalankan otomatis oleh `wrangler deploy` (lihat "build" di wrangler.jsonc).
// Di Cloudflare Workers Builds, API key disimpan sebagai variabel BUILD.
// Skrip ini menyalinnya menjadi secret RUNTIME Worker supaya aplikasi bisa memakainya.
// Isi key tidak pernah dicetak ke log. Di komputer lokal skrip ini dilewati.
import { spawnSync } from "node:child_process";

const key = process.env.ANTHROPIC_API_KEY;
if (!process.env.WORKERS_CI || !key) {
  console.log("[sync-secret] dilewati (bukan build Cloudflare atau key tidak ada).");
  process.exit(0);
}

const result = spawnSync("npx", ["wrangler", "secret", "put", "ANTHROPIC_API_KEY"], {
  input: key,
  stdio: ["pipe", "inherit", "inherit"],
  env: process.env,
});

if (result.status === 0) {
  console.log("[sync-secret] ANTHROPIC_API_KEY berhasil dipasang sebagai secret runtime.");
} else {
  console.warn("[sync-secret] Gagal memasang secret runtime; deploy tetap dilanjutkan.");
}
