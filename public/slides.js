// Pembuat gambar slide carousel (1080×1350) langsung di browser, tanpa layanan luar.
// Juga berisi penulis file ZIP sederhana (tanpa kompresi) untuk unduh banyak gambar sekaligus.
(() => {
  "use strict";

  const W = 1080;
  const H = 1350;
  const PAD = 96;

  const THEME = {
    cream: "#f6f3ee",
    paper: "#fbfaf7",
    ink: "#1f2a2c",
    muted: "#6b7a7c",
    teal: "#2f6f73",
    tealDark: "#24585b",
    tealSoft: "#e4efee",
    line: "#e3ddd3",
  };

  const SERIF = 'Georgia, "Times New Roman", serif';
  const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

  // ---------- Teks ----------
  function wrap(ctx, text, maxWidth) {
    const lines = [];
    for (const para of String(text).split(/\n+/)) {
      const words = para.split(/\s+/).filter(Boolean);
      let line = "";
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width <= maxWidth || !line) {
          line = test;
        } else {
          lines.push(line);
          line = word;
        }
      }
      if (line) lines.push(line);
    }
    return lines;
  }

  // Cari ukuran huruf terbesar yang muat di kotak.
  function fit(ctx, text, { family, weight = "400", style = "", max, min, lineHeight, width, height }) {
    for (let size = max; size >= min; size -= 2) {
      ctx.font = `${style} ${weight} ${size}px ${family}`.trim();
      const lines = wrap(ctx, text, width);
      const h = lines.length * size * lineHeight;
      if (h <= height) return { size, lines, height: h };
    }
    ctx.font = `${style} ${weight} ${min}px ${family}`.trim();
    const lines = wrap(ctx, text, width);
    return { size: min, lines, height: lines.length * min * lineHeight };
  }

  function drawLines(ctx, lines, x, y, size, lineHeight, align = "left") {
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * size * lineHeight));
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

  function footer(ctx, brand, index, total, dark) {
    ctx.save();
    ctx.font = `500 28px ${SANS}`;
    ctx.fillStyle = dark ? "rgba(246,243,238,0.85)" : THEME.muted;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    drop(ctx, PAD + 10, H - 92, 10, dark ? THEME.cream : THEME.teal);
    ctx.fillText(brand, PAD + 34, H - 82);
    ctx.textAlign = "right";
    ctx.fillText(`${index + 1} / ${total}`, W - PAD, H - 82);
    // titik progres (dilewati kalau nama brand terlalu panjang)
    const gap = 22;
    const startX = W / 2 - ((total - 1) * gap) / 2;
    ctx.textAlign = "left";
    const brandEnd = PAD + 34 + ctx.measureText(brand).width;
    const dotsFit = brandEnd + 30 < startX - 10;
    for (let i = 0; dotsFit && i < total; i++) {
      ctx.beginPath();
      ctx.arc(startX + i * gap, H - 92, i === index ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = dark
        ? i === index ? THEME.cream : "rgba(246,243,238,0.4)"
        : i === index ? THEME.teal : THEME.line;
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- Template slide ----------
  function cover(ctx, text, brand, total) {
    ctx.fillStyle = THEME.cream;
    ctx.fillRect(0, 0, W, H);
    ctx.beginPath();
    ctx.arc(W - 40, 120, 300, 0, Math.PI * 2);
    ctx.fillStyle = THEME.tealSoft;
    ctx.fill();
    drop(ctx, W - 190, 210, 46, "rgba(47,111,115,0.18)");

    ctx.fillStyle = THEME.teal;
    ctx.font = `600 30px ${SANS}`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText(brand.toUpperCase(), PAD, 150);

    const box = { width: W - PAD * 2, height: 760 };
    const t = fit(ctx, text, { family: SERIF, weight: "500", max: 96, min: 52, lineHeight: 1.16, ...box });
    ctx.fillStyle = THEME.ink;
    const top = 300 + (box.height - t.height) / 2;
    drawLines(ctx, t.lines, PAD, top, t.size, 1.16);

    ctx.fillStyle = THEME.teal;
    ctx.fillRect(PAD, top + t.height + 40, 96, 6);

    ctx.font = `500 30px ${SANS}`;
    ctx.fillText("Geser untuk baca →", PAD, H - 210);
    footer(ctx, brand, 0, total, false);
  }

  function middle(ctx, text, brand, index, total) {
    ctx.fillStyle = THEME.paper;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = THEME.tealSoft;
    ctx.fillRect(0, 0, 18, H);

    ctx.fillStyle = THEME.teal;
    ctx.font = `500 76px ${SERIF}`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText(String(index + 1).padStart(2, "0"), PAD, 140);
    ctx.fillStyle = THEME.line;
    ctx.fillRect(PAD, 250, W - PAD * 2, 2);

    const box = { width: W - PAD * 2, height: 820 };
    const t = fit(ctx, text, { family: SANS, weight: "500", max: 64, min: 34, lineHeight: 1.38, ...box });
    ctx.fillStyle = THEME.ink;
    drawLines(ctx, t.lines, PAD, 300 + (box.height - t.height) / 2, t.size, 1.38);
    footer(ctx, brand, index, total, false);
  }

  function closing(ctx, text, brand, index, total) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, THEME.teal);
    g.addColorStop(1, THEME.tealDark);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.beginPath();
    ctx.arc(80, H - 160, 320, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();

    const box = { width: W - PAD * 2, height: 760 };
    const t = fit(ctx, text, { family: SANS, weight: "500", max: 64, min: 36, lineHeight: 1.36, ...box });
    ctx.fillStyle = THEME.cream;
    drawLines(ctx, t.lines, PAD, 180 + (box.height - t.height) / 2, t.size, 1.36);

    ctx.fillStyle = "rgba(246,243,238,0.5)";
    ctx.fillRect(PAD, 1010, 96, 4);
    ctx.fillStyle = THEME.cream;
    ctx.font = `italic 400 52px ${SERIF}`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.fillText("Rest, assured.", PAD, 1050);
    footer(ctx, brand, index, total, true);
  }

  function renderSlides(draft, brand) {
    const slides = draft.slides.length ? draft.slides : [draft.judul];
    const total = slides.length;
    return slides.map((text, i) => {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const ctx = c.getContext("2d");
      if (i === 0) cover(ctx, text, brand, total);
      else if (i === total - 1) closing(ctx, text, brand, i, total);
      else middle(ctx, text, brand, i, total);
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

  window.SlideMaker = { renderSlides, canvasToBytes, makeZip, slug, WIDTH: W, HEIGHT: H };
})();
