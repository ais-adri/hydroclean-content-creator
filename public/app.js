(() => {
  "use strict";

  const TOTAL_DRAF = 12;
  const MAX_SLIDE = 7;
  const LAYOUT_LABELS = [
    ["pernyataan", "Pernyataan besar"],
    ["tips", "Tips + ikon"],
    ["poin", "Daftar poin (1 baris = 1 poin)"],
    ["kutipan", "Kutipan"],
  ];
  const STORE_KEY = "hydroclean-draf-v1";

  const DEFAULT_BRIEF = {
    nama: "HydroClean Indonesia",
    hashtagTetap: "",
    dna:
      "Rest, assured. Rumah bersih dan sehat tanpa repot. Keluarga bisa benar-benar istirahat karena tahu rumahnya ditangani tim profesional yang teliti, aman, dan bisa dipercaya.",
    audiens:
      "Mayoritas ibu protektif usia 25–45 tahun di kota besar yang sangat menjaga kesehatan anak dan keluarganya. Punya bayi/balita, anak yang sering main di lantai, sofa, dan kasur, hewan peliharaan, atau anggota keluarga dengan alergi. Waktunya terbatas, teliti memilih jasa yang masuk ke rumah, dan ingin tahu bahan serta prosesnya aman untuk anak.",
    tone:
      "Tenang, hangat, dan meyakinkan, seperti teman yang paham soal kebersihan. Memvalidasi kekhawatiran ibu tanpa menakut-nakuti atau membuat merasa bersalah. Jelas, praktis, menyapa dengan \"kamu\". Tidak lebay, tidak menghakimi, dan tidak membuat klaim yang tidak bisa dibuktikan.",
    pilar: [
      "Edukasi rumah sehat untuk anak & keluarga",
      "Tips perawatan praktis di rumah",
      "Di balik layar: proses & standar kerja HydroClean",
      "Cerita pelanggan & momen tenang di rumah",
    ].join("\n"),
  };

  const CONTOH_ARSIP = `[Potongan artikel blog lama: "Kenapa Kasur Perlu Dicuci, Bukan Cuma Ganti Sprei"]
Sprei memang rutin diganti, tapi kasur di bawahnya jarang tersentuh. Setiap malam, keringat, sel kulit mati, dan remah makanan bisa meresap ke dalam busa dan kain kasur. Lama-lama, kasur jadi tempat nyaman bagi tungau debu, yang dikenal sebagai salah satu pemicu bersin dan gatal pada orang yang alergi. Anak-anak, yang suka melompat dan berguling di kasur, ikut menghirup debu yang terangkat. Menjemur kasur membantu, tapi tidak mengangkat kotoran yang sudah masuk ke lapisan dalam.

[Caption lama, jarang diunggah ulang]
Sofa itu tempat semua cerita keluarga: nonton bareng, si kecil tidur siang, kucing rebahan. Kapan terakhir kali sofamu dibersihkan sampai ke dalam? 🛋️

[Catatan ide yang belum jadi konten]
- Bandingkan: vakum biasa vs cuci ekstraksi, kenapa hasilnya beda
- Checklist sebelum teknisi datang (singkirkan mainan kecil, amankan hewan peliharaan)
- Pertanyaan yang sering ditanya ibu: "Aman nggak buat bayi?", "Berapa lama keringnya?", "Bau nggak?"
- Cerita pelanggan: ibu yang anaknya sering bersin pagi hari, merasa lebih tenang setelah kasur dan karpet dibersihkan
- Tips sehari-hari: tutup kasur dengan pelindung, vakum karpet seminggu sekali, jangan biarkan tumpahan susu mengering
- Konten "sehari bersama teknisi HydroClean": dari datang, cek kondisi, sampai serah terima
- Karpet ruang bermain anak: kotor yang tidak kelihatan`;

  const $ = (id) => document.getElementById(id);
  const el = {
    nama: $("nama"),
    hashtagTetap: $("hashtag-tetap"),
    dna: $("dna"),
    audiens: $("audiens"),
    tone: $("tone"),
    pilar: $("pilar"),
    pilarInfo: $("pilar-info"),
    arsip: $("arsip"),
    arsipInfo: $("arsip-info"),
    generate: $("generate"),
    status: $("status"),
    formError: $("form-error"),
    hasil: $("hasil"),
    groups: $("groups"),
    resetBrief: $("reset-brief"),
    contohArsip: $("contoh-arsip"),
    arsipFile: $("arsip-file"),
    arsipFileBtn: $("arsip-file-btn"),
    arsipLinkForm: $("arsip-link-form"),
    arsipLink: $("arsip-link"),
    arsipLinkBtn: $("arsip-link-btn"),
    arsipStatus: $("arsip-status"),
    cardTpl: $("card-template"),
    editorTpl: $("editor-template"),
    exportCsv: $("export-csv"),
    exportZip: $("export-zip"),
    dialog: $("slide-dialog"),
    dialogNo: $("slide-dialog-no"),
    dialogTitle: $("slide-dialog-title"),
    dialogClose: $("slide-dialog-close"),
    dialogZip: $("slide-dialog-zip"),
    strip: $("slide-strip"),
  };

  // ---------- Penyimpanan di browser ----------
  let state = { brief: { ...DEFAULT_BRIEF }, arsip: "", groups: [] };

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (saved && typeof saved === "object") {
        state.brief = { ...DEFAULT_BRIEF, ...(saved.brief || {}) };
        state.arsip = typeof saved.arsip === "string" ? saved.arsip : "";
        state.groups = Array.isArray(saved.groups)
          ? saved.groups.filter((g) => g.status === "done")
          : [];
      }
    } catch {
      /* abaikan data rusak */
    }
  }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* penyimpanan penuh atau diblokir: aplikasi tetap jalan */
    }
  }

  function readForm() {
    state.brief = {
      nama: el.nama.value.trim(),
      hashtagTetap: el.hashtagTetap.value.trim(),
      dna: el.dna.value.trim(),
      audiens: el.audiens.value.trim(),
      tone: el.tone.value.trim(),
      pilar: el.pilar.value,
    };
    state.arsip = el.arsip.value;
  }

  function fillForm() {
    el.nama.value = state.brief.nama;
    el.hashtagTetap.value = state.brief.hashtagTetap;
    el.dna.value = state.brief.dna;
    el.audiens.value = state.brief.audiens;
    el.tone.value = state.brief.tone;
    el.pilar.value = state.brief.pilar;
    el.arsip.value = state.arsip;
    updateMeta();
  }

  // ---------- Pembagian draf per pilar ----------
  function pilarList() {
    return el.pilar.value
      .split("\n")
      .map((p) => p.replace(/^[-•*\d.)\s]+/, "").trim())
      .filter(Boolean)
      .slice(0, TOTAL_DRAF);
  }

  function distribute(pilars) {
    const base = Math.floor(TOTAL_DRAF / pilars.length);
    const extra = TOTAL_DRAF % pilars.length;
    return pilars.map((p, i) => ({ pilar: p, jumlah: base + (i < extra ? 1 : 0) }));
  }

  function updateMeta() {
    const pilars = pilarList();
    if (pilars.length === 0) {
      el.pilarInfo.textContent = "Isi minimal satu pilar.";
    } else {
      const counts = distribute(pilars).map((d) => d.jumlah);
      const same = counts.every((c) => c === counts[0]);
      el.pilarInfo.textContent = same
        ? `${pilars.length} pilar × ${counts[0]} draf = ${TOTAL_DRAF} draf`
        : `${pilars.length} pilar, masing-masing ${counts.join(" / ")} draf`;
    }
    const n = el.arsip.value.length;
    el.arsipInfo.textContent = `${n.toLocaleString("id-ID")} / 40.000 karakter`;
    el.arsipInfo.classList.toggle("over", n >= 40000);
  }

  // ---------- Tampilan hasil ----------
  function fixedTags() {
    return (state.brief.hashtagTetap || "")
      .split(/[\s,]+/)
      .map((t) => t.replace(/^#*/, ""))
      .filter(Boolean)
      .map((t) => `#${t}`);
  }

  function mergeTags(aiTags) {
    const seen = new Set();
    const out = [];
    for (const t of [...fixedTags(), ...(aiTags || [])]) {
      const k = t.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        out.push(t);
      }
    }
    return out;
  }

  function draftToText(d) {
    const lines = [d.judul, ""];
    d.slides.forEach((s, i) => lines.push(`Slide ${i + 1}: ${s}`));
    lines.push("", "Caption:", d.caption, "", mergeTags(d.hashtags).join(" "));
    return lines.join("\n");
  }

  async function copyText(btn, text, label) {
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "Tersalin ✓";
    } catch {
      btn.textContent = "Gagal menyalin";
    }
    setTimeout(() => (btn.textContent = label), 1800);
  }

  function renderCard(d, no, gi, di) {
    const node = el.cardTpl.content.firstElementChild.cloneNode(true);
    node.querySelector(".card-no").textContent = `#${no}`;
    node.querySelector(".card-title").textContent = d.judul;
    node.querySelector(".badge").hidden = !d.diedit;
    const ol = node.querySelector(".slides");
    for (const s of d.slides) {
      const li = document.createElement("li");
      li.textContent = s;
      ol.appendChild(li);
    }
    node.querySelector(".caption").textContent = d.caption;
    node.querySelector(".tags").textContent = mergeTags(d.hashtags).join(" ");
    const copyBtn = node.querySelector(".copy-btn");
    copyBtn.addEventListener("click", () => copyText(copyBtn, draftToText(d), "Salin draf"));
    const capBtn = node.querySelector(".copy-caption-btn");
    capBtn.addEventListener("click", () =>
      copyText(capBtn, `${d.caption}\n\n${mergeTags(d.hashtags).join(" ")}`, "Salin caption"),
    );
    node.querySelector(".slides-btn").addEventListener("click", () => openSlides(d, no));
    node.querySelector(".edit-btn").addEventListener("click", () => {
      const editor = renderEditor(d, no, gi, di);
      node.replaceWith(editor);
      editor.querySelector(".ed-judul").focus();
    });
    return node;
  }

  function autoGrow(ta) {
    ta.style.height = "auto";
    ta.style.height = `${ta.scrollHeight + 2}px`;
  }

  function renderEditor(d, no, gi, di) {
    const node = el.editorTpl.content.firstElementChild.cloneNode(true);
    node.querySelector(".card-no").textContent = `#${no}`;
    const judul = node.querySelector(".ed-judul");
    const list = node.querySelector(".ed-slides");
    const addBtn = node.querySelector(".ed-add-slide");
    const caption = node.querySelector(".ed-caption");
    const tags = node.querySelector(".ed-tags");
    const err = node.querySelector(".ed-error");

    judul.value = d.judul;
    caption.value = d.caption;
    tags.value = (d.hashtags || []).join(" ");

    function refreshSlideControls() {
      const items = list.querySelectorAll("li");
      addBtn.hidden = items.length >= MAX_SLIDE;
      items.forEach((li) => (li.querySelector(".ed-remove").hidden = items.length <= 1));
    }

    function makeSelect(cls, label, options, value) {
      const wrap = document.createElement("label");
      wrap.className = "ed-opt";
      const span = document.createElement("span");
      span.textContent = label;
      const sel = document.createElement("select");
      sel.className = cls;
      for (const [v, t] of options) {
        const o = document.createElement("option");
        o.value = v;
        o.textContent = t;
        sel.appendChild(o);
      }
      sel.value = value;
      wrap.append(span, sel);
      return wrap;
    }

    function addSlide(text, ds = {}) {
      const li = document.createElement("li");
      const ta = document.createElement("textarea");
      ta.rows = 2;
      ta.value = text;
      ta.className = "ed-text";
      ta.setAttribute("aria-label", "Teks slide");
      ta.addEventListener("input", () => autoGrow(ta));
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "ed-remove";
      rm.setAttribute("aria-label", "Hapus slide");
      rm.textContent = "×";
      rm.addEventListener("click", () => {
        li.remove();
        refreshSlideControls();
      });
      const opts = document.createElement("div");
      opts.className = "ed-opts";
      opts.append(
        makeSelect("ed-layout", "Gaya", LAYOUT_LABELS, ds.layout || "pernyataan"),
        makeSelect("ed-ikon", "Ikon", SlideMaker.ICONS.map((k) => [k, k]), ds.ikon || "tetes"),
      );
      const sorotWrap = document.createElement("label");
      sorotWrap.className = "ed-opt";
      const sorotLabel = document.createElement("span");
      sorotLabel.textContent = "Kata sorotan";
      const sorot = document.createElement("input");
      sorot.type = "text";
      sorot.className = "ed-sorot";
      sorot.value = ds.sorot || "";
      sorot.placeholder = "salin dari teks slide";
      sorotWrap.append(sorotLabel, sorot);
      opts.appendChild(sorotWrap);
      li.append(ta, rm, opts);
      list.appendChild(li);
      requestAnimationFrame(() => autoGrow(ta));
      refreshSlideControls();
      return ta;
    }

    d.slides.forEach((s, i) => addSlide(s, (d.desain || [])[i]));
    addBtn.addEventListener("click", () => addSlide("").focus());
    requestAnimationFrame(() => autoGrow(caption));
    caption.addEventListener("input", () => autoGrow(caption));

    node.querySelector(".ed-cancel").addEventListener("click", () => {
      node.replaceWith(renderCard(d, no, gi, di));
    });

    node.querySelector(".ed-save").addEventListener("click", () => {
      const rows = [...list.querySelectorAll("li")]
        .map((li) => ({
          teks: li.querySelector(".ed-text").value.trim(),
          layout: li.querySelector(".ed-layout").value,
          ikon: li.querySelector(".ed-ikon").value,
          sorot: li.querySelector(".ed-sorot").value.trim(),
        }))
        .filter((r) => r.teks)
        .slice(0, MAX_SLIDE);
      const slides = rows.map((r) => r.teks);
      if (!judul.value.trim()) {
        err.textContent = "Judul tidak boleh kosong.";
        err.hidden = false;
        return judul.focus();
      }
      if (slides.length === 0) {
        err.textContent = "Isi minimal satu slide.";
        err.hidden = false;
        return;
      }
      const updated = {
        judul: judul.value.trim(),
        slides,
        desain: rows.map(({ layout, ikon, sorot }) => ({ layout, ikon, sorot })),
        caption: caption.value.trim(),
        hashtags: parseTags(tags.value),
        diedit: true,
      };
      state.groups[gi].drafts[di] = updated;
      save();
      node.replaceWith(renderCard(updated, no, gi, di));
    });

    return node;
  }

  function parseTags(text) {
    return (text || "")
      .split(/[\s,]+/)
      .map((t) => t.replace(/^#*/, ""))
      .filter(Boolean)
      .map((t) => `#${t}`);
  }

  function skeletonCard() {
    const div = document.createElement("div");
    div.className = "card skeleton";
    div.setAttribute("aria-hidden", "true");
    div.innerHTML = '<div class="bar short"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div>';
    return div;
  }

  function startNo(gi) {
    let no = 1;
    for (let i = 0; i < gi; i++) {
      const g = state.groups[i];
      no += g.status === "done" ? g.drafts.length : g.jumlah;
    }
    return no;
  }

  function buildGroup(gi) {
    const g = state.groups[gi];
    const section = document.createElement("section");
    section.className = "group";
    section.dataset.gi = String(gi);
    const head = document.createElement("div");
    head.className = "group-head";
    const h3 = document.createElement("h3");
    h3.textContent = g.pilar;
    const info = document.createElement("span");
    info.className = "group-state";
    head.append(h3, info);
    section.appendChild(head);

    const cards = document.createElement("div");
    cards.className = "cards";
    if (g.status === "loading") {
      info.textContent = `menulis ${g.jumlah} draf…`;
      for (let i = 0; i < g.jumlah; i++) cards.appendChild(skeletonCard());
    } else if (g.status === "error") {
      const box = document.createElement("div");
      box.className = "group-error";
      const p = document.createElement("p");
      p.className = "error";
      p.textContent = g.error;
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "ghost";
      retry.textContent = "Coba lagi pilar ini";
      retry.addEventListener("click", () => runGroups([gi]));
      box.append(p, retry);
      cards.appendChild(box);
    } else {
      info.textContent = `${g.drafts.length} draf`;
      let no = startNo(gi);
      g.drafts.forEach((d, di) => cards.appendChild(renderCard(d, no++, gi, di)));
    }
    section.appendChild(cards);
    return section;
  }

  function render() {
    el.groups.replaceChildren();
    el.hasil.hidden = state.groups.length === 0;
    state.groups.forEach((_, gi) => el.groups.appendChild(buildGroup(gi)));
    updateExport();
  }

  // Ganti satu pilar saja, supaya kartu lain yang sedang diedit tidak hilang.
  function renderGroup(gi) {
    const old = el.groups.querySelector(`.group[data-gi="${gi}"]`);
    if (old) old.replaceWith(buildGroup(gi));
    else render();
    updateExport();
  }

  // ---------- Ekspor CSV untuk Canva Bulk Create ----------
  function allDrafts() {
    return state.groups
      .filter((g) => g.status === "done")
      .flatMap((g) => g.drafts.map((d) => ({ ...d, pilar: g.pilar })));
  }

  function updateExport() {
    const off = running > 0 || allDrafts().length === 0;
    el.exportCsv.disabled = off;
    el.exportZip.disabled = off || zipping;
  }

  // ---------- Gambar slide ----------
  let zipping = false;
  let dialogDraft = null;

  function brandName() {
    return state.brief.nama || "HydroClean Indonesia";
  }

  function draftFolder(d, no) {
    return `${String(no).padStart(2, "0")}-${SlideMaker.slug(d.judul)}`;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function openSlides(d, no) {
    await SlideMaker.ready();
    dialogDraft = { d, no };
    el.dialogNo.textContent = `Draf #${no}`;
    el.dialogTitle.textContent = d.judul;
    el.strip.replaceChildren();
    const canvases = SlideMaker.renderSlides(d, brandName());
    const folder = draftFolder(d, no);
    canvases.forEach((c, i) => {
      const a = document.createElement("a");
      a.href = c.toDataURL("image/png");
      a.download = `${folder}-slide-${i + 1}.png`;
      a.title = `Unduh slide ${i + 1}`;
      const img = document.createElement("img");
      img.src = a.href;
      img.alt = `Slide ${i + 1}: ${d.slides[i] || d.judul}`;
      a.appendChild(img);
      el.strip.appendChild(a);
    });
    if (typeof el.dialog.showModal === "function") el.dialog.showModal();
    else el.dialog.setAttribute("open", "");
  }

  async function zipDrafts(list, filename, btn) {
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Menyiapkan gambar…";
    try {
      await SlideMaker.ready();
      const files = [];
      for (const { d, no } of list) {
        const canvases = SlideMaker.renderSlides(d, brandName());
        const folder = draftFolder(d, no);
        for (let i = 0; i < canvases.length; i++) {
          const data = await SlideMaker.canvasToBytes(canvases[i]);
          files.push({ name: list.length > 1 ? `${folder}/slide-${i + 1}.png` : `${folder}-slide-${i + 1}.png`, data });
        }
      }
      downloadBlob(SlideMaker.makeZip(files), filename);
      btn.textContent = "Terunduh ✓";
    } catch {
      btn.textContent = "Gagal, coba lagi";
    }
    setTimeout(() => {
      btn.textContent = label;
      btn.disabled = false;
      updateExport();
    }, 1800);
  }

  function exportAllImages() {
    let no = 1;
    const list = allDrafts().map((d) => ({ d, no: no++ }));
    const today = new Date().toISOString().slice(0, 10);
    zipping = true;
    zipDrafts(list, `slide-carousel-hydroclean-${today}.zip`, el.exportZip).finally(() => {
      zipping = false;
    });
  }

  function csvCell(v) {
    const s = String(v ?? "");
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function buildCsv() {
    const header = ["no", "pilar", "judul"];
    for (let i = 1; i <= MAX_SLIDE; i++) header.push(`slide_${i}`);
    header.push("caption", "hashtag");
    const rows = [header];
    allDrafts().forEach((d, i) => {
      const row = [i + 1, d.pilar, d.judul];
      for (let i = 0; i < MAX_SLIDE; i++) row.push(d.slides[i] || "");
      row.push(d.caption, mergeTags(d.hashtags).join(" "));
      rows.push(row);
    });
    return rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
  }

  function exportCsv() {
    const blob = new Blob([buildCsv()], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const today = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `draf-carousel-hydroclean-${today}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- Memanggil server ----------
  let running = 0;

  function setBusy() {
    el.generate.disabled = running > 0;
    const total = state.groups.length;
    const done = state.groups.filter((g) => g.status === "done").length;
    const failed = state.groups.filter((g) => g.status === "error").length;
    if (running > 0) {
      el.status.textContent = `Sedang menulis… ${done} dari ${total} pilar selesai.`;
    } else if (total > 0 && failed > 0) {
      el.status.textContent = `${done} dari ${total} pilar selesai. Ada yang gagal, coba lagi di bawah.`;
    } else if (total > 0) {
      const n = state.groups.reduce((s, g) => s + g.drafts.length, 0);
      el.status.textContent = `Selesai: ${n} draf siap direview.`;
    } else {
      el.status.textContent = "";
    }
  }

  async function runOne(gi) {
    const g = state.groups[gi];
    g.status = "loading";
    g.error = "";
    running++;
    renderGroup(gi);
    setBusy();
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          brief: {
            nama: state.brief.nama,
            dna: state.brief.dna,
            audiens: state.brief.audiens,
            tone: state.brief.tone,
          },
          pilar: g.pilar,
          semuaPilar: state.groups.map((x) => x.pilar),
          jumlah: g.jumlah,
          arsip: state.arsip,
        }),
      });
      let data = {};
      try {
        data = await res.json();
      } catch {
        /* respons bukan JSON */
      }
      if (!res.ok || !Array.isArray(data.drafts)) {
        throw new Error(data.error || "Server tidak merespons dengan benar. Coba lagi.");
      }
      g.drafts = data.drafts;
      g.status = "done";
    } catch (err) {
      g.status = "error";
      g.error =
        err instanceof TypeError
          ? "Koneksi terputus. Periksa internet lalu coba lagi."
          : err.message;
    } finally {
      running--;
      save();
      renderGroup(gi);
      setBusy();
    }
  }

  function runGroups(indexes) {
    indexes.forEach((gi) => runOne(gi));
  }

  function showFormError(msg) {
    el.formError.textContent = msg;
    el.formError.hidden = !msg;
  }

  function onGenerate() {
    readForm();
    const pilars = pilarList();
    if (!state.brief.nama || !state.brief.dna || !state.brief.audiens || !state.brief.tone) {
      return showFormError("Lengkapi dulu brand brief (nama, DNA, audiens, dan tone).");
    }
    if (pilars.length === 0) {
      return showFormError("Isi minimal satu pilar konten.");
    }
    if (state.arsip.trim().length < 50) {
      el.arsip.focus();
      return showFormError("Tempel bahan arsip dulu (minimal beberapa kalimat), atau tekan \"Pakai contoh bahan\".");
    }
    showFormError("");
    if (
      state.groups.some((g) => g.status === "done") &&
      !confirm("Draf yang sekarang akan diganti dengan 12 draf baru. Lanjutkan?")
    ) {
      return;
    }
    state.groups = distribute(pilars).map((d) => ({ ...d, status: "loading", drafts: [], error: "" }));
    save();
    render();
    el.hasil.scrollIntoView({ behavior: "smooth", block: "start" });
    runGroups(state.groups.map((_, i) => i));
  }

  // ---------- Event ----------
  el.generate.addEventListener("click", onGenerate);
  el.exportCsv.addEventListener("click", exportCsv);
  el.exportZip.addEventListener("click", exportAllImages);
  el.dialogClose.addEventListener("click", () => el.dialog.close());
  el.dialog.addEventListener("click", (e) => {
    if (e.target === el.dialog) el.dialog.close();
  });
  el.dialogZip.addEventListener("click", () => {
    if (!dialogDraft) return;
    const { d, no } = dialogDraft;
    zipDrafts([{ d, no }], `${draftFolder(d, no)}.zip`, el.dialogZip);
  });
  el.resetBrief.addEventListener("click", () => {
    const arsip = el.arsip.value;
    state.brief = { ...DEFAULT_BRIEF };
    fillForm();
    el.arsip.value = arsip;
    readForm();
    save();
  });
  el.contohArsip.addEventListener("click", () => {
    if (el.arsip.value.trim() && !confirm("Ganti isi kotak arsip dengan contoh bahan?")) return;
    el.arsip.value = CONTOH_ARSIP;
    readForm();
    updateMeta();
    save();
  });
  // ---------- Sumber bahan: unggah file & ambil dari link ----------
  const MAX_ARSIP = 40000;

  function arsipStatus(msg, kind = "") {
    el.arsipStatus.textContent = msg;
    el.arsipStatus.className = `sumber-status ${kind}`;
  }

  // Tambahkan teks ke kotak arsip (bukan mengganti), diberi label sumbernya.
  function tambahBahan(label, teks) {
    const isi = teks.replace(/\n{3,}/g, "\n\n").trim();
    if (!isi) return { masuk: 0, terpotong: false };
    const lama = el.arsip.value.trimEnd();
    const blok = `${lama ? "\n\n" : ""}=== ${label} ===\n${isi}`;
    const sisa = MAX_ARSIP - lama.length;
    const potong = blok.length > sisa;
    el.arsip.value = lama + blok.slice(0, Math.max(0, sisa));
    readForm();
    updateMeta();
    save();
    return { masuk: Math.max(0, Math.min(blok.length, sisa)), terpotong: potong };
  }

  // .docx = file ZIP berisi word/document.xml. Kita buka sendiri di browser.
  async function bacaZipEntry(buf, nama) {
    const v = new DataView(buf);
    let eocd = -1;
    for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) {
      if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("bukan zip");
    const total = v.getUint16(eocd + 10, true);
    let p = v.getUint32(eocd + 16, true);
    const dec = new TextDecoder();
    for (let n = 0; n < total; n++) {
      if (v.getUint32(p, true) !== 0x02014b50) break;
      const metode = v.getUint16(p + 10, true);
      const ukuran = v.getUint32(p + 20, true);
      const nLen = v.getUint16(p + 28, true);
      const xLen = v.getUint16(p + 30, true);
      const cLen = v.getUint16(p + 32, true);
      const lokal = v.getUint32(p + 42, true);
      const namaFile = dec.decode(new Uint8Array(buf, p + 46, nLen));
      if (namaFile === nama) {
        const mulai = lokal + 30 + v.getUint16(lokal + 26, true) + v.getUint16(lokal + 28, true);
        const data = new Uint8Array(buf, mulai, ukuran);
        if (metode === 0) return dec.decode(data);
        if (metode !== 8) throw new Error("kompresi tidak dikenal");
        const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        return await new Response(stream).text();
      }
      p += 46 + nLen + xLen + cLen;
    }
    throw new Error("isi dokumen tidak ditemukan");
  }

  async function teksDocx(file) {
    const xml = await bacaZipEntry(await file.arrayBuffer(), "word/document.xml");
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const paragraf = [];
    for (const p of doc.getElementsByTagName("w:p")) {
      let t = "";
      for (const node of p.getElementsByTagName("*")) {
        if (node.tagName === "w:t") t += node.textContent;
        else if (node.tagName === "w:tab") t += " ";
        else if (node.tagName === "w:br") t += "\n";
      }
      paragraf.push(t.trim());
    }
    return paragraf.join("\n").replace(/\n{3,}/g, "\n\n");
  }

  let pdfjsLib = null;
  async function teksPdf(file) {
    if (!pdfjsLib) {
      pdfjsLib = await import("/vendor/pdfjs/pdf.min.mjs");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.mjs";
    }
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const halaman = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      arsipStatus(`Membaca ${file.name}: halaman ${i} dari ${pdf.numPages}…`);
      const isi = await (await pdf.getPage(i)).getTextContent();
      let t = "";
      for (const item of isi.items) {
        t += item.str;
        if (item.hasEOL) t += "\n";
        else if (item.str && !item.str.endsWith(" ")) t += " ";
      }
      halaman.push(t.replace(/[ \t]+\n/g, "\n").trim());
    }
    await pdf.destroy();
    return halaman.join("\n\n");
  }

  async function teksFile(file) {
    const nama = file.name.toLowerCase();
    if (nama.endsWith(".docx")) return teksDocx(file);
    if (nama.endsWith(".pdf") || file.type === "application/pdf") return teksPdf(file);
    if (nama.endsWith(".doc")) throw new Error("Format .doc lama belum didukung. Simpan ulang sebagai .docx di Word.");
    if (nama.endsWith(".txt") || nama.endsWith(".md") || file.type.startsWith("text/")) return file.text();
    throw new Error("Jenis file belum didukung. Pakai .docx, .pdf, atau .txt.");
  }

  async function prosesFiles(files) {
    const list = [...files];
    if (list.length === 0) return;
    el.arsipFileBtn.disabled = true;
    const hasil = [];
    let gagal = 0;
    let terpotong = false;
    for (const file of list) {
      if (file.size > 20 * 1024 * 1024) {
        hasil.push(`${file.name}: terlalu besar (maks. 20 MB)`);
        gagal++;
        continue;
      }
      arsipStatus(`Membaca ${file.name}…`);
      try {
        const teks = await teksFile(file);
        if (teks.trim().length < 20) {
          throw new Error(
            file.name.toLowerCase().endsWith(".pdf")
              ? "PDF ini sepertinya hasil scan (berupa gambar), jadi teksnya tidak terbaca."
              : "File ini kosong.",
          );
        }
        const r = tambahBahan(file.name, teks);
        terpotong ||= r.terpotong;
        hasil.push(`${file.name} ✓`);
      } catch (e) {
        console.error(e);
        gagal++;
        const pesan = e?.message && !/zip|kompresi|isi dokumen/.test(e.message) ? e.message : "file tidak bisa dibaca.";
        hasil.push(`${file.name}: ${pesan}`);
      }
    }
    el.arsipFileBtn.disabled = false;
    el.arsipFile.value = "";
    let msg = hasil.join(" · ");
    if (terpotong) msg += " · Kotak arsip penuh (40.000 karakter), sisa teks tidak dimasukkan.";
    arsipStatus(msg, gagal === list.length ? "err" : "ok");
  }

  el.arsipFileBtn.addEventListener("click", () => el.arsipFile.click());
  el.arsipFile.addEventListener("change", () => prosesFiles(el.arsipFile.files));

  // Boleh juga seret file langsung ke kotak arsip.
  el.arsip.addEventListener("dragover", (e) => {
    if (![...(e.dataTransfer?.types || [])].includes("Files")) return;
    e.preventDefault();
    el.arsip.classList.add("drop");
  });
  el.arsip.addEventListener("dragleave", () => el.arsip.classList.remove("drop"));
  el.arsip.addEventListener("drop", (e) => {
    if (!e.dataTransfer?.files?.length) return;
    e.preventDefault();
    el.arsip.classList.remove("drop");
    prosesFiles(e.dataTransfer.files);
  });

  el.arsipLinkForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    let link = el.arsipLink.value.trim();
    if (!link) return el.arsipLink.focus();
    if (!/^https?:\/\//i.test(link)) link = `https://${link}`;
    el.arsipLinkBtn.disabled = true;
    arsipStatus("Membuka artikel…");
    try {
      const res = await fetch("/api/ambil-link", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: link }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Artikel tidak bisa diambil.");
      const label = data.judul ? `${data.judul} (${data.sumber || link})` : data.sumber || link;
      const r = tambahBahan(label, data.teks);
      el.arsipLink.value = "";
      arsipStatus(
        `Artikel "${data.judul || link}" masuk ke kotak arsip (${r.masuk.toLocaleString("id-ID")} karakter).` +
          (r.terpotong ? " Kotak arsip penuh, sebagian teks tidak dimasukkan." : ""),
        "ok",
      );
    } catch (err) {
      arsipStatus(err.message || "Artikel tidak bisa diambil.", "err");
    } finally {
      el.arsipLinkBtn.disabled = false;
    }
  });

  for (const input of [el.nama, el.hashtagTetap, el.dna, el.audiens, el.tone, el.pilar, el.arsip]) {
    input.addEventListener("input", () => {
      readForm();
      updateMeta();
      save();
    });
  }
  el.hashtagTetap.addEventListener("change", render);

  if (window.SlideMaker) SlideMaker.ready();
  load();
  fillForm();
  render();
  setBusy();
})();
