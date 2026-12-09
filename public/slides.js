// Pembuat gambar slide carousel (1080×1350) langsung di browser, tanpa layanan luar.
// Juga berisi penulis file ZIP sederhana (tanpa kompresi) untuk unduh banyak gambar sekaligus.
(() => {
  "use strict";

  const W = 1080;
  const H = 1350;
  const PAD = 96;

  // Warna brand HydroClean: #00aed0 (utama), #5fcbe8 (kedua), #d4f0f7 (muda).
  // "teal" = versi lebih gelap dari warna utama, dipakai untuk teks/ikon supaya tetap terbaca.
  const THEME = {
    cream: "#ffffff",
    paper: "#f6fcfd",
    ink: "#0d3440",
    muted: "#5b7883",
    brand: "#00aed0",
    brand2: "#5fcbe8",
    teal: "#00849f",
    tealDark: "#006c85",
    closeTop: "#00a2c2",
    tealSoft: "#d4f0f7",
    line: "#cde8ef",
  };

  const FONT = '"DM Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  const SERIF = FONT; // font brand HydroClean
  const SANS = FONT;

  // ---------- Aset (logo & font) ----------
  const IMG = {};
  const ASSETS = {
    logo: "/brand/logo-cyan.png",
    logoWhite: "/brand/logo-white.png",
    logoFullWhite: "/brand/logo-full-white.png",
  };
  let readyPromise = null;

  function loadImage(key, src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        IMG[key] = img;
        resolve();
      };
      img.onerror = () => resolve(); // tanpa logo pun slide tetap bisa dibuat
      img.src = src;
    });
  }

  function ready() {
    if (!readyPromise) {
      const fonts = document.fonts
        ? ["400 40px \"DM Sans\"", "500 40px \"DM Sans\"", "600 40px \"DM Sans\"", "700 40px \"DM Sans\"", "italic 500 40px \"DM Sans\""].map((f) =>
            document.fonts.load(f).catch(() => {}),
          )
        : [];
      readyPromise = Promise.all([
        ...Object.entries(ASSETS).map(([k, v]) => loadImage(k, v)),
        ...fonts,
      ]);
    }
    return readyPromise;
  }

  // Gambar logo dengan tinggi tertentu; kembalikan lebar yang terpakai.
  function logo(ctx, key, x, y, height, fallbackText, color) {
    const img = IMG[key];
    if (img) {
      const w = (img.width / img.height) * height;
      ctx.drawImage(img, x, y, w, height);
      return w;
    }
    ctx.save();
    ctx.font = `600 ${Math.round(height * 0.55)}px ${SANS}`;
    ctx.fillStyle = color;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText(fallbackText, x, y);
    const w = ctx.measureText(fallbackText).width;
    ctx.restore();
    return w;
  }

  // ---------- Ikon (garis, kotak 24×24) ----------
  const ICONS = {
    tetes: "M12 3C12 3 5 10.5 5 15a7 7 0 0 0 14 0C19 10.5 12 3 12 3Z",
    rumah: "M3 11L12 4l9 7M5 9.5V20h14V9.5M10 20v-6h4v6",
    kasur: "M3 18V7M3 13h18v5M3 16h18M6 13v-2.5A1.5 1.5 0 0 1 7.5 9H10a1.5 1.5 0 0 1 1.5 1.5V13",
    sofa: "M4 11V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3M2 13a2 2 0 0 1 4 0v2h12v-2a2 2 0 0 1 4 0v5H2ZM5 18v2M19 18v2",
    karpet: "M5 4h14v16H5ZM8 7h8v10H8ZM5 2v2M9 2v2M13 2v2M17 2v2M5 20v2M9 20v2M13 20v2M17 20v2",
    anak: "M14.5 6a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0ZM6 21v-4a6 6 0 0 1 12 0v4",
    perisai: "M12 3l7 3v5c0 4.5-3 8-7 10c-4-2-7-5.5-7-10V6ZM9 12l2 2l4-4",
    daun: "M5 19C5 10 11 5 20 4c-1 9-6 15-15 15ZM5 19l8-8",
    jam: "M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0ZM12 7v5l3 2",
    centang: "M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0ZM8 12l3 3l5-6",
    hati: "M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 6.5A4.5 4.5 0 0 1 21 8.5C21 11.5 19 15 12 20Z",
    tanya: "M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0ZM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.7M12 16.8v.2",
    kilau: "M12 3l1.8 7.2L21 12l-7.2 1.8L12 21l-1.8-7.2L3 12l7.2-1.8ZM19 2.5v3M17.5 4h3",
    lampu: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.8.6 1 1.4 1 2.1h5c0-.7.2-1.5 1-2.1A6 6 0 0 0 12 3Z",
    kalender: "M4 6h16v14H4ZM4 10h16M8 3v4M16 3v4",
  };
  const PATHS = {};

  function icon(ctx, name, cx, cy, size, color, lineWidth = 1.8) {
    const d = ICONS[name] || ICONS.tetes;
    PATHS[name] = PATHS[name] || new Path2D(d);
    const scale = size / 24;
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke(PATHS[name]);
    ctx.restore();
  }

  // ---------- Teks dengan kata sorotan ----------
  // Ubah teks jadi daftar kata; kata yang termasuk frasa "sorot" diberi tanda.
  function tokenize(text, sorot) {
    const words = [];
    const re = /\S+/g;
    const lower = text.toLowerCase();
    const key = (sorot || "").trim().toLowerCase();
    const at = key ? lower.indexOf(key) : -1;
    let m;
    while ((m = re.exec(text))) {
      const start = m.index;
      const end = start + m[0].length;
      const hi = at >= 0 && start < at + key.length && end > at;
      words.push({ w: m[0], hi });
    }
    return words;
  }

  function layoutWords(ctx, words, maxWidth) {
    const space = ctx.measureText(" ").width;
    const lines = [];
    let line = [];
    let width = 0;
    for (const word of words) {
      const ww = ctx.measureText(word.w).width;
      const next = line.length ? width + space + ww : ww;
      if (next > maxWidth && line.length) {
        lines.push(line);
        line = [word];
        width = ww;
      } else {
        line.push(word);
        width = next;
      }
    }
    if (line.length) lines.push(line);
    return lines;
  }

  function setFont(ctx, f, size) {
    ctx.font = `${f.style || ""} ${f.weight || "400"} ${size}px ${f.family}`.trim();
  }

  // Cari ukuran huruf terbesar supaya semua paragraf muat di kotak.
  function fitRich(ctx, paragraphs, f) {
    for (let size = f.max; size >= f.min; size -= 2) {
      setFont(ctx, f, size);
      const blocks = paragraphs.map((p) => layoutWords(ctx, p, f.width - (f.indent || 0)));
      const count = blocks.reduce((n, b) => n + b.length, 0);
      const h = count * size * f.lineHeight + (blocks.length - 1) * (f.gap || 0) * size;
      if (h <= f.height || size === f.min) return { size, blocks, height: h };
    }
  }

  function drawWords(ctx, line, x, y, color, hiColor, marker) {
    const space = ctx.measureText(" ").width;
    const size = parseFloat(/(\d+)px/.exec(ctx.font)[1]);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    // Latar "stabilo" di belakang kata sorotan (satu blok per rangkaian kata).
    if (marker) {
      const pad = size * 0.14;
      let cx = x;
      let runStart = null;
      let runEnd = 0;
      const flush = () => {
        if (runStart === null) return;
        ctx.fillStyle = marker;
        ctx.fillRect(runStart - pad, y + size * 0.1, runEnd - runStart + pad * 2, size * 1.12);
        runStart = null;
      };
      for (const word of line) {
        const w = ctx.measureText(word.w).width;
        if (word.hi) {
          if (runStart === null) runStart = cx;
          runEnd = cx + w;
        } else flush();
        cx += w + space;
      }
      flush();
    }
    let cx = x;
    for (const word of line) {
      ctx.fillStyle = word.hi ? hiColor : color;
      ctx.fillText(word.w, cx, y);
      cx += ctx.measureText(word.w).width + space;
    }
  }

  function drawRich(ctx, fitted, x, y, f, color, hiColor, bullet, marker = THEME.tealSoft) {
    const { size, blocks } = fitted;
    let cy = y;
    setFont(ctx, f, size);
    blocks.forEach((lines, bi) => {
      if (bullet) bullet(bi, cy, size);
      lines.forEach((line) => {
        drawWords(ctx, line, x + (f.indent || 0), cy, color, hiColor, marker);
        cy += size * f.lineHeight;
      });
      cy += (f.gap || 0) * size;
    });
  }

  // ---------- Elemen dekoratif ----------
  function drop(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 1.55);
    ctx.bezierCurveTo(cx + r * 0.35, cy - r * 0.95, cx + r, cy - r * 0.35, cx + r, cy + r * 0.15);
    ctx.arc(cx, cy + r * 0.15, r, 0, Math.PI, false);
    ctx.bezierCurveTo(cx - r, cy - r * 0.35, cx - r * 0.35, cy - r * 0.95, cx, cy - r * 1.55);
    ctx.fill();
    ctx.restore();
  }

  function footer(ctx, brand, index, total, dark, withLogo = true) {
    ctx.save();
    if (withLogo) logo(ctx, dark ? "logoWhite" : "logo", PAD, H - 122, 52, brand, dark ? "#fff" : THEME.brand);
    ctx.font = `500 28px ${SANS}`;
    ctx.fillStyle = dark ? "rgba(255,255,255,0.9)" : THEME.muted;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "right";
    ctx.fillText(`${index + 1} / ${total}`, W - PAD, H - 84);
    // titik progres di tengah
    const gap = 22;
    const startX = W / 2 - ((total - 1) * gap) / 2;
    for (let i = 0; i < total; i++) {
      ctx.beginPath();
      ctx.arc(startX + i * gap, H - 94, i === index ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = dark
        ? i === index ? "#ffffff" : "rgba(255,255,255,0.45)"
        : i === index ? THEME.brand : THEME.line;
      ctx.fill();
    }
    ctx.restore();
  }

  function base(ctx) {
    ctx.fillStyle = THEME.paper;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = THEME.tealSoft;
    ctx.fillRect(0, 0, 18, H);
  }

  function slideNumber(ctx, index) {
    ctx.fillStyle = THEME.brand;
    ctx.font = `600 64px ${SERIF}`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText(String(index + 1).padStart(2, "0"), PAD, 130);
    ctx.fillStyle = THEME.line;
    ctx.fillRect(PAD, 225, W - PAD * 2, 2);
  }

  // ---------- Template slide ----------
  function cover(ctx, text, ds, brand, total) {
    ctx.fillStyle = THEME.cream;
    ctx.fillRect(0, 0, W, H);
    // lingkaran dekoratif warna brand (di pojok, tidak menabrak teks)
    ctx.beginPath();
    ctx.arc(W + 10, 70, 250, 0, Math.PI * 2);
    ctx.fillStyle = THEME.tealSoft;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W + 10, 70, 300, Math.PI * 0.5, Math.PI * 0.95);
    ctx.strokeStyle = THEME.brand2;
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.stroke();
    icon(ctx, ds.ikon, W - 150, 150, 110, THEME.brand, 1.5);

    logo(ctx, "logo", PAD, 120, 96, brand, THEME.brand);

    const f = { family: SERIF, weight: "700", max: 92, min: 48, lineHeight: 1.18, width: W - PAD * 2, height: 590 };
    const t = fitRich(ctx, [tokenize(text, ds.sorot)], f);
    const top = 420 + (f.height - t.height) / 2;
    drawRich(ctx, t, PAD, top, f, THEME.ink, THEME.teal);

    ctx.fillStyle = THEME.brand;
    ctx.fillRect(PAD, top + t.height + 40, 110, 8);
    ctx.font = `500 30px ${SANS}`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillStyle = THEME.teal;
    ctx.fillText("Geser untuk baca →", PAD, H - 220);
    footer(ctx, brand, 0, total, false, false);
  }

  function pernyataan(ctx, text, ds, brand, index, total) {
    base(ctx);
    slideNumber(ctx, index);
    const f = { family: SERIF, weight: "600", max: 76, min: 40, lineHeight: 1.24, width: W - PAD * 2, height: 800 };
    const t = fitRich(ctx, [tokenize(text, ds.sorot)], f);
    drawRich(ctx, t, PAD, 290 + (f.height - t.height) / 2, f, THEME.ink, THEME.teal);
    footer(ctx, brand, index, total, false);
  }

  function tips(ctx, text, ds, brand, index, total) {
    base(ctx);
    slideNumber(ctx, index);
    ctx.beginPath();
    ctx.arc(PAD + 80, 380, 80, 0, Math.PI * 2);
    ctx.fillStyle = THEME.tealSoft;
    ctx.fill();
    icon(ctx, ds.ikon, PAD + 80, 380, 92, THEME.teal, 1.7);
    const f = { family: SANS, weight: "500", max: 62, min: 34, lineHeight: 1.36, width: W - PAD * 2, height: 600 };
    const t = fitRich(ctx, [tokenize(text, ds.sorot)], f);
    drawRich(ctx, t, PAD, 510 + (f.height - t.height) / 2, f, THEME.ink, THEME.teal);
    footer(ctx, brand, index, total, false);
  }

  function poin(ctx, text, ds, brand, index, total) {
    const rows = text.split(/\n+/).map((r) => r.replace(/^[-•*\d.)\s]+/, "").trim()).filter(Boolean);
    if (rows.length < 2) return pernyataan(ctx, text, ds, brand, index, total);
    base(ctx);
    slideNumber(ctx, index);
    let heading = "";
    if (rows[0].endsWith(":")) heading = rows.shift();
    const AREA_TOP = 290;
    const AREA_H = 820;
    let ht = null;
    const hf = { family: SERIF, weight: "500", max: 60, min: 38, lineHeight: 1.2, width: W - PAD * 2, height: 220 };
    if (heading) ht = fitRich(ctx, [tokenize(heading, ds.sorot)], hf);
    const headH = ht ? ht.height + 56 : 0;
    const f = {
      family: SANS, weight: "500", max: 56, min: 32, lineHeight: 1.3, gap: 0.75, indent: 92,
      width: W - PAD * 2, height: AREA_H - headH,
    };
    const t = fitRich(ctx, rows.map((r) => tokenize(r, ds.sorot)), f);
    const y0 = AREA_TOP + (AREA_H - headH - t.height) / 2;
    if (ht) drawRich(ctx, ht, PAD, y0, hf, THEME.ink, THEME.teal);
    const startY = y0 + headH;
    drawRich(ctx, t, PAD, startY, f, THEME.ink, THEME.teal, (bi, y, size) => {
      const cy = y + size * 0.62;
      ctx.beginPath();
      ctx.arc(PAD + 30, cy, 30, 0, Math.PI * 2);
      ctx.fillStyle = THEME.tealSoft;
      ctx.fill();
      ctx.save();
      ctx.strokeStyle = THEME.teal;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(PAD + 17, cy);
      ctx.lineTo(PAD + 26, cy + 9);
      ctx.lineTo(PAD + 43, cy - 9);
      ctx.stroke();
      ctx.restore();
      setFont(ctx, f, size);
    });
    footer(ctx, brand, index, total, false);
  }

  function kutipan(ctx, text, ds, brand, index, total) {
    ctx.fillStyle = THEME.tealSoft;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = THEME.brand;
    ctx.font = `700 300px Georgia, "Times New Roman", serif`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText("“", PAD - 14, 60);
    icon(ctx, ds.ikon, W - PAD - 40, 190, 80, "rgba(47,111,115,0.6)", 1.6);
    const f = { family: SERIF, style: "italic", weight: "500", max: 72, min: 40, lineHeight: 1.26, width: W - PAD * 2, height: 720 };
    const t = fitRich(ctx, [tokenize(text, ds.sorot)], f);
    const top = 360 + (f.height - t.height) / 2;
    drawRich(ctx, t, PAD, top, f, THEME.ink, THEME.teal, null, "#ffffff");
    footer(ctx, brand, index, total, false);
  }

  function closing(ctx, text, ds, brand, index, total) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, THEME.closeTop);
    g.addColorStop(1, THEME.tealDark);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.beginPath();
    ctx.arc(W - 60, 140, 260, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(95,203,232,0.25)";
    ctx.fill();
    icon(ctx, ds.ikon, PAD + 44, 180, 88, "rgba(255,255,255,0.95)", 1.6);

    const f = { family: SANS, weight: "500", max: 62, min: 36, lineHeight: 1.36, width: W - PAD * 2, height: 560 };
    const t = fitRich(ctx, [tokenize(text, ds.sorot)], f);
    drawRich(ctx, t, PAD, 290 + (f.height - t.height) / 2, f, "#ffffff", "#ffffff", null, "rgba(255,255,255,0.22)");

    logo(ctx, "logoFullWhite", PAD, 930, 190, `${brand} · Rest, assured.`, "#ffffff");
    footer(ctx, brand, index, total, true, false);
  }

  const MIDDLE = { pernyataan, tips, poin, kutipan };

  function renderSlides(draft, brand) {
    const slides = draft.slides.length ? draft.slides : [draft.judul];
    const total = slides.length;
    return slides.map((text, i) => {
      const ds = { layout: "pernyataan", sorot: "", ikon: "tetes", ...((draft.desain || [])[i] || {}) };
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d");
      if (i === 0) cover(ctx, text, ds, brand, total);
      else if (i === total - 1 && total > 1) closing(ctx, text, ds, brand, i, total);
      else (MIDDLE[ds.layout] || pernyataan)(ctx, text, ds, brand, i, total);
      return c;
    });
  }

  function canvasToBytes(canvas) {
    return new Promise((resolve, reject) =>
      canvas.toBlob(async (b) => {
        if (!b) return reject(new Error("Gagal membuat gambar"));
        resolve(new Uint8Array(await b.arrayBuffer()));
      }, "image/png"),
    );
  }

  // ---------- ZIP sederhana (metode "store") ----------
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function makeZip(files) {
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;
    const now = new Date();
    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
    const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

    for (const f of files) {
      const name = enc.encode(f.name);
      const crc = crc32(f.data);
      const size = f.data.length;

      const local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);
      local.setUint16(6, 0x0800, true); // nama file UTF-8
      local.setUint16(8, 0, true);
      local.setUint16(10, dosTime, true);
      local.setUint16(12, dosDate, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, size, true);
      local.setUint32(22, size, true);
      local.setUint16(26, name.length, true);
      local.setUint16(28, 0, true);
      parts.push(new Uint8Array(local.buffer), name, f.data);

      const cd = new DataView(new ArrayBuffer(46));
      cd.setUint32(0, 0x02014b50, true);
      cd.setUint16(4, 20, true);
      cd.setUint16(6, 20, true);
      cd.setUint16(8, 0x0800, true);
      cd.setUint16(10, 0, true);
      cd.setUint16(12, dosTime, true);
      cd.setUint16(14, dosDate, true);
      cd.setUint32(16, crc, true);
      cd.setUint32(20, size, true);
      cd.setUint32(24, size, true);
      cd.setUint16(28, name.length, true);
      cd.setUint32(42, offset, true);
      central.push(new Uint8Array(cd.buffer), name);

      offset += 30 + name.length + size;
    }

    const cdSize = central.reduce((s, p) => s + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true);
    end.setUint32(16, offset, true);

    return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: "application/zip" });
  }

  function slug(text, max = 40) {
    return (
      String(text)
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, max)
        .replace(/-+$/g, "") || "draf"
    );
  }

  window.SlideMaker = { ready, renderSlides, canvasToBytes, makeZip, slug, LAYOUTS: Object.keys(MIDDLE), ICONS: Object.keys(ICONS), WIDTH: W, HEIGHT: H };
})();
