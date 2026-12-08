# Draf Carousel HydroClean

Aplikasi web satu halaman: brand brief + bahan arsip → 12 draf carousel Instagram (judul/hook, 5–7 slide, caption, hashtag) dalam Bahasa Indonesia, dibuat oleh Claude (Opus 5.5).

## Cara kerja singkat

- `public/` berisi halaman web yang dilihat pengguna (HTML, CSS, JavaScript).
- `src/index.js` adalah server kecil (Cloudflare Worker). Halaman memanggil `/api/generate` sekali per pilar konten (paralel), server menambahkan API key lalu meminta Claude menulis draf.
- API key **hanya** disimpan sebagai *secret* di Cloudflare (`ANTHROPIC_API_KEY`). Tidak ada di kode dan tidak pernah dikirim ke browser.
- Isian brief, arsip, dan hasil disimpan di browser pengguna (localStorage), bukan di server.

## Deploy ke Cloudflare (sekali saja)

1. Login ke https://dash.cloudflare.com
2. Menu **Workers & Pages** → **Create** → **Import a repository** → sambungkan GitHub → pilih repo ini.
3. Biarkan pengaturan build bawaan (deploy command: `npx wrangler deploy`), lalu **Deploy**.
4. Setelah jadi, buka Worker-nya → **Settings** → **Variables and Secrets** → **Add**:
   - Type: **Secret**
   - Name: `ANTHROPIC_API_KEY`
   - Value: API key dari console Anthropic
5. Buka link `https://hydroclean-content-creator.<subdomain>.workers.dev`.

Setiap ada perubahan kode di branch `main`, Cloudflare otomatis memasang versi baru.

**Disarankan:** pasang batas pengeluaran bulanan di console Anthropic sebagai pengaman kalau link tersebar.

## Uji lokal tanpa API key

```bash
npm install
echo 'MOCK_MODE=1' > .dev.vars
npx wrangler dev
```

Dengan `MOCK_MODE=1`, server mengembalikan draf contoh tanpa memanggil AI.
