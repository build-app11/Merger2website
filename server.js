const express = require("express");
const ns = require("./netsafe");
const multer = require("multer");
const mammoth = require("mammoth");
const AdmZip = require("adm-zip");
const pdfParse = require("pdf-parse/lib/pdf-parse.js");
const { JSDOM, VirtualConsole } = require("jsdom");
const { Readability } = require("@mozilla/readability");
const phon = require("./phon");
const podcast = require("./podcast");
const news = require("./news");
const article = require("./article");
const engines = require("./engines");
const pron = require("./pron");
const tf = require("./textfmt");
const fs = require("fs");
const os = require("os");
const path = require("path");

const app = express();
const ROOT = __dirname;

// ---------- Pengaturan dasar ----------
// TRUST_PROXY: isi bila server ada di belakang proxy/CDN (mis. TRUST_PROXY=1) supaya batas laju memakai IP pengunjung asli.
if (process.env.TRUST_PROXY) app.set("trust proxy", /^\d+$/.test(process.env.TRUST_PROXY) ? +process.env.TRUST_PROXY : process.env.TRUST_PROXY);
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.set({ "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "Permissions-Policy": "geolocation=(), payment=()" });
  next();
});
// gzip untuk halaman dan JSON (opsional: npm install compression). Aliran NDJSON (transkripsi) dan audio tidak dikompres supaya tetap mengalir.
try {
  const compression = require("compression");
  app.use(compression({ filter: (req, res) => (/^\/api\/(?:podcast|tts|clone)/.test(req.path) ? false : compression.filter(req, res)) }));
} catch (e) { /* tidak terpasang: dilewati */ }

// ---------- CORS (opsional) ----------
// Bawaan: hanya satu origin (halaman yang dilayani server ini sendiri). Kalau halaman statis di-host di tempat lain
// (mis. GitHub Pages) dan server ini di Codespaces/VPS, isi CORS_ORIGIN, misalnya CORS_ORIGIN=https://nama.github.io
// (pisahkan koma untuk beberapa origin). "*" hanya untuk uji coba: jangan dipakai di produksi.
const CORS_ORIGINS = (process.env.CORS_ORIGIN || "").split(",").map((x) => x.trim()).filter(Boolean);
if (CORS_ORIGINS.includes("*")) console.warn("PERINGATAN: CORS_ORIGIN=* mengizinkan situs mana pun memakai server ini. Sebutkan origin yang dipercaya.");
app.use(["/api", "/healthz", "/v1/score"], (req, res, next) => {
  const o = req.headers.origin;
  if (o && (CORS_ORIGINS.includes("*") || CORS_ORIGINS.includes(o))) {
    res.set({ "Access-Control-Allow-Origin": CORS_ORIGINS.includes("*") ? "*" : o, Vary: "Origin",
      "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS", "Access-Control-Allow-Headers": "Content-Type, X-Admin-Token" });
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// ---------- Batas laju per IP ----------
// Tiga tingkat: umum, layanan yang memanggil situs lain atau memakai CPU, dan aksi berat. RATE_LIMIT_SCALE=0 mematikan,
// RATE_LIMIT_SCALE=2 melonggarkan dua kali lipat. Angka per menit per IP.
const SCALE = process.env.RATE_LIMIT_SCALE == null ? 1 : Math.max(0, +process.env.RATE_LIMIT_SCALE || 0);
const lim = (n) => ns.rateLimit({ max: Math.round(n * SCALE), windowMs: 60000 });
app.use("/api", lim(400));
app.use(["/api/tts", "/api/translate", "/api/detect", "/api/word", "/api/phon", "/api/extract", "/api/news", "/api/podcast/feed", "/api/file"], lim(150));
app.use(["/api/podcast/transcribe", "/api/clone"], lim(20));
app.use("/v1/score", lim(150));
// Aksi yang mengubah data (suara klon) bisa dikunci dengan token: ADMIN_TOKEN=... npm start (header X-Admin-Token).
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
const adminOnly = ns.requireToken(ADMIN_TOKEN);
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });
const uploadSmall = multer({ storage: multer.memoryStorage(), limits: { fileSize: 12 * 1024 * 1024, files: 1 } });   // sampel suara klon (3-30 dtk)
app.use(express.json({ limit: "1mb" }));

const clean = (t) => t.replace(/\s+/g, " ").trim();
const wrap = (fn) => async (req, res) => {
  try { res.json(await fn(req)); } catch (e) { res.status(e.status || 400).json({ error: e.message }); }
};

// Cek server: dipakai halaman untuk tahu apakah fitur server tersedia
app.get("/api/health", (req, res) => res.json({ ok: true, app: "learning-fun", version: require("./package.json").version }));

// ---------- Skor ucapan (pronunciada) lewat port yang sama ----------
app.get("/healthz", pron.proxy);
app.post("/v1/score", pron.proxy);

// ---------- Laporan kesalahan dari pemutar ----------
// Ditambahkan ke reports/reports.jsonl (folder ini tidak disajikan ke publik). Membacanya lewat GET /api/report butuh ADMIN_TOKEN.
const REPORT_FILE = process.env.REPORT_FILE || path.join(ROOT, "reports", "reports.jsonl");
const REPORT_MAX = 5 * 1024 * 1024;
app.post("/api/report", lim(10), wrap(async (req) => {
  const b = req.body || {}, s = (v, n) => String(v == null ? "" : v).slice(0, n).trim();
  const r = { at: new Date().toISOString(), kind: s(b.kind, 20), page: s(b.page, 60), slug: s(b.slug, 200), quote: s(b.quote, 500), note: s(b.note, 500) };
  if (!r.quote && !r.note) throw new Error("Laporan kosong");
  const size = await fs.promises.stat(REPORT_FILE).then((x) => x.size, () => 0);
  if (size > REPORT_MAX) throw Object.assign(new Error("Kotak laporan penuh"), { status: 507 });
  await fs.promises.mkdir(path.dirname(REPORT_FILE), { recursive: true });
  await fs.promises.appendFile(REPORT_FILE, JSON.stringify(r) + "\n");
  return { ok: true };
}));
app.get("/api/report", (req, res, next) => (ADMIN_TOKEN ? next() : res.status(404).json({ error: "Isi ADMIN_TOKEN untuk membaca laporan." })), adminOnly, async (req, res) => {
  res.type("text/plain").send(await fs.promises.readFile(REPORT_FILE, "utf8").catch(() => ""));
});

// ---------- Halaman statis ----------
// Folder proyek ini berisi kode server, jadi hanya berkas halaman yang disajikan (bukan server.js, node_modules, models, dsb.).
const STATIC_OK = /^\/(?:[A-Za-z0-9_-]+\.html|lf-api\.js|theme\.js|lf-stats\.js|lf-collect\.js|lf-goals\.js|lf-weak\.js|lf-report\.js|lf-drill\.js|lf-pomodoro\.js|lf-tour\.js|lf-share\.js|lf-player\.js|lf-coach\.js|lf-anim\.js|navbar\.js|qr-gen\.js|qr-scan\.js|connected-speech\.js|i18n\.js|pwa\.js|sw\.js|manifest\.webmanifest|robots\.txt|sitemap\.xml|icons\/[A-Za-z0-9_-]+\.(?:png|svg)|data\/(?:lang\/)?[A-Za-z0-9_.-]+\.json)$/;
app.get("/", (req, res) => res.sendFile(path.join(ROOT, "index.html")));
// URL bersih: /path dilayani dari path.html; /path.html dialihkan permanen ke /path (index.html -> /).
app.get(/^\/([A-Za-z0-9_-]+)\.html$/, (req, res, next) => {
  const name = req.params[0];
  if (!fs.existsSync(path.join(ROOT, name + ".html"))) return next();
  const q = req.originalUrl.indexOf("?");
  res.redirect(301, (name === "index" ? "/" : "/" + name) + (q >= 0 ? req.originalUrl.slice(q) : ""));
});
app.get(/^\/([A-Za-z0-9_-]+)$/, (req, res, next) => {
  const f = path.join(ROOT, req.params[0] + ".html");
  if (!fs.existsSync(f)) return next();
  res.sendFile(f, { dotfiles: "deny", maxAge: 0 }, (e) => { if (e) next(); });
});
app.get(STATIC_OK, (req, res, next) => res.sendFile(path.join(ROOT, req.path), { dotfiles: "deny", maxAge: req.path.startsWith("/icons/") ? "7d" : 0 }, (e) => { if (e) next(); }));

// Web Link
app.get("/api/extract", wrap(async (req) => {
  const r = await ns.safeFetch(req.query.url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; SuaraTTS/2.0)" }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error("Situs membalas dengan status " + r.status);
  return fromHtml((await readLimited(r, 5 * 1024 * 1024)).toString("utf8"), r.finalUrl);
}));

// jsdom mencetak seluruh isi stylesheet ke terminal bila CSS-nya tidak bisa diurai (situs besar seperti The Guardian sering begini).
// CSS tidak dibutuhkan untuk mengambil teks, jadi <style> dibuang sebelum diurai dan konsol jsdom dibuat diam.
const quietDom = () => new VirtualConsole();
function fromHtml(html, url) {
  html = String(html).replace(/<style\b[\s\S]*?<\/style>/gi, "");
  const dom = new JSDOM(html, { url: url || "http://localhost", virtualConsole: quietDom() });
  try { article.prepare(dom.window.document); } catch (e) {}   // buang menu/iklan/"baca juga", buka bagian "read more"
  let image = "";
  try {
    const m = dom.window.document.querySelector('meta[property="og:image"],meta[name="og:image"],meta[name="twitter:image"],meta[property="twitter:image"]');
    if (m && m.content) { const iu = new URL(m.content.trim(), url || "http://localhost"); if (/^https?:$/.test(iu.protocol)) image = iu.href; }
  } catch (e) {}
  const art = new Readability(dom.window.document).parse();
  if (!art || !art.textContent.trim()) throw new Error("Isi artikel tidak ditemukan");
  let text = "";
  try { text = tf.fromParagraphs(article.extractText(new JSDOM("<!doctype html><body>" + art.content, { virtualConsole: quietDom() }).window.document)); } catch (e) {}
  const raw = clean(art.textContent);
  // Pengaman: kalau pembersihan membuang terlalu banyak, anggap berlebihan dan pakai hasil Readability apa adanya.
  return { title: art.title, image, text: text && (raw.length < 600 || text.length >= raw.length * 0.35) ? text : raw };
}

// ---------- Podcast (RSS) -> teks ----------
// safeFetch: lihat netsafe.js (memeriksa alamat di setiap pengalihan dan menyambung ke alamat yang sudah diperiksa)
const safeFetch = ns.safeFetch;
async function readLimited(r, max) {
  const parts = []; let n = 0;
  for await (const c of r.body) { n += c.length; if (n > max) throw new Error("Respons terlalu besar"); parts.push(c); }
  return Buffer.concat(parts);
}
const POD_UA = "Mozilla/5.0 (compatible; SuaraTTS/3.1)";
const AUDIO_EXT = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|mp4|webm)$/i;

// URL feed RSS -> daftar episode. URL langsung ke file audio juga diterima (jadi satu episode).
app.get("/api/podcast/feed", wrap(async (req) => {
  const r = await safeFetch(req.query.url, { headers: { "User-Agent": POD_UA, Accept: "application/rss+xml, application/xml;q=0.9, text/xml;q=0.9, */*;q=0.5" }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error("Server membalas dengan status " + r.status);
  const ct = (r.headers.get("content-type") || "").toLowerCase(), u = new URL(r.finalUrl);
  if (/^(audio|video)\//.test(ct) || AUDIO_EXT.test(u.pathname)) {
    try { await r.body.cancel(); } catch (e) {}
    let name = u.pathname.split("/").pop() || "Audio";
    try { name = decodeURIComponent(name); } catch (e) {}
    name = name.replace(AUDIO_EXT, "") || "Audio";
    return { title: name, episodes: [{ title: name, date: "", dur: 0, audio: r.finalUrl }] };
  }
  return podcast.parseFeed((await readLimited(r, 10 * 1024 * 1024)).toString("utf8"));
}));

// Transkripsi: unduh audio ke file sementara, jalankan Whisper per 30 detik, kirim hasilnya bertahap (NDJSON).
// Satu transkripsi dalam satu waktu supaya CPU server tidak berebut. Jendela Whisper yang sedang diproses tidak bisa
// diputus di tengah jalan, jadi permintaan baru setelah pembatalan menunggu pekerjaan lama selesai (bukan ditolak).
let podJob = null;
app.post("/api/podcast/transcribe", async (req, res) => {
  const b = req.body || {}, model = String(b.model || "base"), lang = String(b.lang || "auto").toLowerCase();
  const start = Math.max(0, Math.min(+b.start || 0, 86400));
  if (!podcast.MODELS[model]) return res.status(400).json({ error: "Model tidak dikenal" });
  if (lang !== "auto" && !/^[a-z]{2,3}$/.test(lang)) return res.status(400).json({ error: "Bahasa tidak valid" });
  if (podJob && podJob.ac.signal.aborted) await Promise.race([podJob.done, new Promise((ok) => setTimeout(ok, 120000))]);
  if (podJob) return res.status(409).json({ error: "Masih ada transkripsi lain yang berjalan. Tunggu selesai atau batalkan dulu." });
  const ac = new AbortController();
  let finish; podJob = { ac, done: new Promise((ok) => { finish = ok; }) };
  res.on("close", () => ac.abort());
  res.set({ "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" });
  res.flushHeaders();
  const send = (o) => { if (!res.writableEnded && !res.destroyed) res.write(JSON.stringify(o) + "\n"); };
  const beat = setInterval(() => send({ type: "ping" }), 15000);   // jaga koneksi tetap hidup saat satu jendela lama diproses
  let dir = null;
  try {
    send({ type: "status", msg: "Mengunduh audio…" });
    const r = await safeFetch(b.url, { headers: { "User-Agent": POD_UA }, signal: ac.signal });
    if (!r.ok) throw new Error("Server audio membalas dengan status " + r.status);
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "suara-pod-"));
    const file = path.join(dir, "audio");
    let t0 = 0;
    await podcast.saveBody(r, file, { onBytes: (n, len) => { const t = Date.now(); if (t - t0 > 400) { t0 = t; send({ type: "dl", n, len }); } } });
    if (ac.signal.aborted) return;
    send({ type: "status", msg: "Memuat model Whisper…" });
    const asr = await podcast.getAsr(model, (pct) => send({ type: "model", pct }));
    if (ac.signal.aborted) return;
    send({ type: "status", msg: "Mentranskripsi…" });
    const out = await podcast.transcribeFile(file, {
      asr, lang, start, signal: ac.signal,
      onSegment: (s) => send({ type: "seg", s: s.s, e: s.e, text: s.text }),
      onProgress: (t) => send({ type: "progress", t }),
    });
    if (!out.aborted) send({ type: "done" });
  } catch (e) {
    if (!ac.signal.aborted) send({ type: "error", error: e.message });
  } finally {
    clearInterval(beat);
    podJob = null; finish(); podcast.asrIdle();
    if (dir) fs.rm(dir, { recursive: true, force: true }, () => {});
    res.end();
  }
});
// Whisper di browser: server hanya mengunduh audio dan men-decode ke PCM 16 kHz mono (aliran biner), model berjalan di perangkat pengguna.
let pcmBusy = 0;
app.get("/api/podcast/pcm", async (req, res) => {
  const start = Math.max(0, Math.min(+req.query.start || 0, 86400));
  if (!req.query.url) return res.status(400).json({ error: "URL audio kosong" });
  if (pcmBusy >= 4) return res.status(429).json({ error: "Server sedang menyiapkan audio lain. Coba lagi sebentar lagi." });
  pcmBusy++;
  const ac = new AbortController();
  res.on("close", () => ac.abort());
  let dir = null;
  try {
    const r = await safeFetch(req.query.url, { headers: { "User-Agent": POD_UA }, signal: ac.signal });
    if (!r.ok) throw new Error("Server audio membalas dengan status " + r.status);
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "suara-pod-"));
    const file = path.join(dir, "audio");
    await podcast.saveBody(r, file);
    if (ac.signal.aborted) return;
    res.set({ "Content-Type": "application/octet-stream", "Cache-Control": "no-store", "X-Accel-Buffering": "no" });
    const out = await podcast.pcmStream(file, start, res, ac.signal);
    if (!out.aborted) res.end();
  } catch (e) {
    if (ac.signal.aborted) return;
    if (!res.headersSent) res.status(502).json({ error: e.message }); else res.destroy();
  } finally {
    pcmBusy--;
    if (dir) fs.rm(dir, { recursive: true, force: true }, () => {});
  }
});
app.get("/api/podcast/status", wrap(async () => podcast.status()));

// ---------- Berita (RSS) ----------
// Feed RSS 2.0 / Atom / RSS 1.0 -> daftar artikel. Bila yang ditempel adalah alamat situs (HTML), feed-nya dicari
// lewat <link rel="alternate"> lalu dimuat. Semua pengambilan lewat safeFetch (alamat privat ditolak, termasuk di pengalihan).
const NEWS_UA = "Mozilla/5.0 (compatible; SuaraTTS/3.2)";
app.get("/api/news/feed", wrap(async (req) => {
  let url = req.query.url;
  for (let hop = 0; hop < 2; hop++) {
    const r = await safeFetch(url, { headers: { "User-Agent": NEWS_UA, Accept: "application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.9, text/html;q=0.6, */*;q=0.5" }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error("Server membalas dengan status " + r.status);
    const body = (await readLimited(r, 10 * 1024 * 1024)).toString("utf8");
    try {
      return Object.assign(news.parseNews(body, { base: r.finalUrl }), { url: r.finalUrl });
    } catch (e) {
      const found = hop === 0 ? news.discoverFeeds(body, r.finalUrl) : [];
      if (!found.length) throw e;
      url = found[0];
    }
  }
}));

// Isi lengkap satu artikel, dipakai saat artikel ditambahkan ke Library: hanya isinya (tanpa menu, iklan, "baca juga", dsb.),
// dan bila artikelnya dipecah ke beberapa halaman, halaman lanjutannya ikut dibaca (maks. 8 halaman).
async function fetchArticlePage(url) {
  const r = await safeFetch(url, { headers: { "User-Agent": NEWS_UA, Accept: "text/html, application/xhtml+xml;q=0.9, */*;q=0.5" }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error("Situs membalas dengan status " + r.status);
  const ct = (r.headers.get("content-type") || "").toLowerCase();
  if (/^(audio|video|image)\//.test(ct) || /pdf/.test(ct)) { try { await r.body.cancel(); } catch (e) {} throw new Error("Tautan ini bukan halaman artikel"); }
  return { html: (await readLimited(r, 5 * 1024 * 1024)).toString("utf8"), url: r.finalUrl };
}
app.get("/api/news/article", wrap(async (req) => article.readAll(fetchArticlePage, fromHtml, req.query.url)));

// Audio MP3 untuk fitur unduh. Memakai endpoint suara Google Translate (tidak resmi), dipotong <= 180 karakter per permintaan.
function ttsLang(x) {
  const l = String(x || "id").trim();
  if (/^zh-(tw|hk|hant)/i.test(l)) return "zh-TW";
  if (/^zh/i.test(l)) return "zh-CN";
  const b = l.split("-")[0].toLowerCase();
  return !b || b === "und" ? "id" : b;
}
function ttsPieces(text, max = 180) {
  const out = []; let s = String(text).replace(/\s+/g, " ").trim();
  while (s.length > max) {
    let k = Math.max(...[". ", "! ", "? ", "。", "！", "？", ", ", "、", " "].map((c) => s.lastIndexOf(c, max - 1)));
    k = k < max * 0.4 ? max : k + 1;
    out.push(s.slice(0, k).trim()); s = s.slice(k).trim();
  }
  if (s) out.push(s);
  return out;
}
async function ttsPiece(q, tl) {
  const url = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=" + encodeURIComponent(tl) + "&q=" + encodeURIComponent(q) + "&textlen=" + q.length;
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36", Referer: "https://translate.google.com/" }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error("Layanan suara menolak permintaan (HTTP " + r.status + ")");
  return Buffer.from(await r.arrayBuffer());
}
app.post("/api/tts", async (req, res) => {
  try {
    const text = String((req.body && req.body.text) || "").slice(0, 1200);
    if (!text.trim()) throw new Error("Teks kosong");
    const tl = ttsLang(req.body && req.body.lang), pieces = ttsPieces(text), bufs = [];
    for (let i = 0; i < pieces.length; i += 3) bufs.push(...(await Promise.all(pieces.slice(i, i + 3).map((x) => ttsPiece(x, tl)))));
    res.set("Content-Type", "audio/mpeg").send(Buffer.concat(bufs));
  } catch (e) { res.status(502).json({ error: e.message }); }
});

// Mesin suara di server: Piper, Pocket, dan Supertonic (model disimpan di server; Piper dan Pocket juga bisa dijalankan di perangkat dari browser)
app.post("/api/tts/engine", async (req, res) => {
  try {
    const wavBuf = await engines.synth(req.body || {});
    res.set("Content-Type", "audio/wav").send(wavBuf);
  } catch (e) { res.status(502).json({ error: e.message }); }
});
app.post("/api/tts/engine/preload", wrap(async (req) => { await engines.preload(req.body || {}); return { ok: true }; }));
app.get("/api/tts/engine/status", wrap(async () => engines.status()));
// Suara klon (Pocket TTS): sampel WAV 3-30 detik milik pengguna
app.get("/api/clone", wrap(async () => ({ clones: engines.cloneList() })));
app.post("/api/clone", adminOnly, uploadSmall.single("audio"), wrap(async (req) => engines.cloneAdd(req.body && req.body.name, req.file && req.file.buffer, req.body && req.body.lang)));
app.delete("/api/clone/:id", adminOnly, wrap(async (req) => ({ ok: engines.cloneDel(req.params.id) })));
app.get("/api/tts/piper/voices", wrap(async () => ({ voices: await engines.piperVoices() })));

// EPUB: baca urutan bab (spine) lalu ambil teksnya
function fromEpub(buf) {
  const zip = new AdmZip(buf);
  const read = (p) => { const e = zip.getEntry(p); return e ? e.getData().toString("utf8") : ""; };
  const opfPath = (read("META-INF/container.xml").match(/full-path="([^"]+)"/) || [])[1];
  if (!opfPath) throw new Error("EPUB tidak valid");
  const opf = read(opfPath), dir = opfPath.includes("/") ? opfPath.replace(/[^/]+$/, "") : "";
  const manifest = {};
  (opf.match(/<item\b[^>]*>/g) || []).forEach((t) => {
    const id = (t.match(/\bid="([^"]+)"/) || [])[1], href = (t.match(/\bhref="([^"]+)"/) || [])[1];
    if (id && href) manifest[id] = href;
  });
  const parts = [];
  for (const m of opf.matchAll(/<itemref\b[^>]*idref="([^"]+)"/g)) {
    const href = manifest[m[1]];
    if (!href) continue;
    const html = read(dir + decodeURIComponent(href.split("#")[0]));
    if (html) parts.push(...tf.domBlocks(new JSDOM(html.replace(/<style\b[\s\S]*?<\/style>/gi, ""), { virtualConsole: quietDom() }).window.document.body));
  }
  const dec = (x) => String(x || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").trim();
  const title = dec((opf.match(/<dc:title[^>]*>([^<]+)/) || [])[1]);
  const author = dec((opf.match(/<dc:creator[^>]*>([^<]+)/) || [])[1]);
  // halaman sampul sering hanya gambar: tulis judul dan penulis di awal supaya bagian depan buku tetap terbaca
  const head = [title, author].filter((x) => x && !parts.slice(0, 5).some((p) => p.toLowerCase() === x.toLowerCase()));
  return { title, text: head.concat(parts).join("\n") };
}

// File: PDF, DOCX, HTML, TXT, MD
app.post("/api/file", upload.single("file"), wrap(async (req) => {
  const f = req.file;
  if (!f) throw new Error("File tidak ditemukan");
  const name = f.originalname.replace(/\.\w+$/, "");
  const ext = (f.originalname.split(".").pop() || "").toLowerCase();
  let text = "";
  if (ext === "pdf") text = tf.mergePdfPages((await pdfParse(f.buffer, { pagerender: tf.pdfPageText })).text);
  else if (ext === "docx") text = tf.fromParagraphs((await mammoth.extractRawText({ buffer: f.buffer })).value);
  else if (ext === "epub") { const r = fromEpub(f.buffer); text = r.text; if (r.title) return { title: r.title, text }; }
  else if (ext === "html" || ext === "htm") text = fromHtml(f.buffer.toString("utf8")).text;
  else if (ext === "txt" || ext === "md") text = tf.textToParas(f.buffer.toString("utf8"));
  else throw new Error("Format ." + ext + " belum didukung");
  text = text.trim();   // paragraf dipertahankan: satu "\n" per paragraf
  if (!text) throw new Error("Tidak ada teks di file ini (mungkin PDF hasil scan, coba fitur Scan)");
  return { title: name, text };
}));

// Terjemahan (endpoint web Google Translate, gratis tanpa API key, tidak resmi)
async function gt(q, tl, dts) {
  const body = new URLSearchParams({ client: "gtx", sl: "auto", tl, q });
  dts.forEach((d) => body.append("dt", d));
  const r = await fetch("https://translate.googleapis.com/translate_a/single", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body, signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Error("Layanan terjemahan menolak permintaan (" + r.status + ")");
  return r.json();
}
const segs = (d) => (d[0] || []).map((x) => (x && x[0]) || "").join("");

app.post("/api/translate", wrap(async (req) => {
  const { texts, tl } = req.body || {};
  if (!Array.isArray(texts) || !tl || texts.length > 40) throw new Error("Permintaan tidak valid");
  const out = await gt(texts.join("\n"), tl, ["t"]).then((d) => segs(d).split("\n")).catch(() => null);
  if (out && out.length === texts.length) return { out };
  return { out: await Promise.all(texts.map((t) => gt(t, tl, ["t"]).then(segs))) };
}));

// Deteksi bahasa teks (memakai hasil sl=auto dari Google Translate)
app.post("/api/detect", wrap(async (req) => {
  const text = String((req.body && req.body.text) || "").trim().slice(0, 500);
  if (!text) throw new Error("Teks kosong");
  const d = await gt(text, "en", ["t"]);
  let l = String(d[2] || "").trim();
  l = { iw: "he", jw: "jv", in: "id" }[l] || l;
  if (!l || l === "auto") throw new Error("Bahasa tidak terdeteksi");
  return { lang: l };
}));

// Fonetik per kata (lokal): tiap kalimat dikembalikan sebagai daftar segmen untuk ditampilkan di bawah tiap kata
app.post("/api/phon", wrap(async (req) => {
  const { texts, l, rm, ip } = req.body || {};
  if (!Array.isArray(texts) || !texts.length || texts.length > 6) throw new Error("Permintaan tidak valid");
  const L = String(l || ""), want = { rm: !!rm, ip: !!ip && !!L };
  const r = await Promise.all(texts.map((t) => phon.analyzeWords(String(t), L, want).catch(() => null)));
  return { items: r.map((ws) => (ws ? {
    t: ws.map((x) => x.t), wl: ws.map((x) => (x.wl ? 1 : 0)),
    rm: want.rm ? ws.map((x) => x.rm || "") : null, ip: want.ip ? ws.map((x) => x.ip || "") : null } : null)) };
}));
app.get("/api/phon/status", wrap(async () => phon.status()));

// Kamus: FreeDictionaryAPI.com (data Wiktionary), sama dengan pop up kamus di player-video
const FD_URL = "https://freedictionaryapi.com/api/v1/entries/";
const FD_CACHE = new Map();
function fdCands(q, lc) {
  if (lc !== "en") return [q];
  const a = [q], add = (x) => { if (x && x.length > 2 && !a.includes(x)) a.push(x); };
  if (/'s$/.test(q)) add(q.slice(0, -2));
  if (/n't$/.test(q)) add(q.slice(0, -3));
  if (/ies$/.test(q)) add(q.slice(0, -3) + "y");
  if (/(ches|shes|sses|xes|zes)$/.test(q)) add(q.slice(0, -2));
  if (/s$/.test(q)) add(q.slice(0, -1));
  if (/ing$/.test(q)) { const b = q.slice(0, -3); add(b); add(b + "e"); if (/(.)\1$/.test(b)) add(b.slice(0, -1)); }
  if (/ied$/.test(q)) add(q.slice(0, -3) + "y");
  if (/ed$/.test(q)) { const b = q.slice(0, -2); add(b); add(q.slice(0, -1)); if (/(.)\1$/.test(b)) add(b.slice(0, -1)); }
  if (/ly$/.test(q)) add(q.slice(0, -2));
  return a.slice(0, 5);
}
async function fdLookup(q, lc) {
  const key = lc + ":" + q;
  if (FD_CACHE.has(key)) return FD_CACHE.get(key);
  let res = null;
  for (const w of fdCands(q, lc)) {
    const r = await fetch(FD_URL + lc + "/" + encodeURIComponent(w) + "?translations=true", { signal: AbortSignal.timeout(10000) });
    if (r.status === 404) continue;
    if (!r.ok) throw new Error(r.status === 429 ? "Batas permintaan kamus tercapai. Coba lagi nanti." : "Kamus tidak bisa dimuat (" + r.status + ").");
    const j = await r.json();
    if (j && j.entries && j.entries.length) { res = { word: w, entries: j.entries }; break; }
  }
  if (FD_CACHE.size > 500) FD_CACHE.clear();
  FD_CACHE.set(key, res);
  return res;
}
function fdArti(entries, codes) {
  const out = new Set();
  const walk = (x) => { (x.translations || []).forEach((t) => { if (t.language && codes.includes(t.language.code) && t.word) out.add(t.word); }); (x.subsenses || []).forEach(walk); };
  entries.forEach((e) => (e.senses || []).forEach(walk));
  return [...out].slice(0, 8);
}

app.get("/api/word", wrap(async (req) => {
  const { w, s, tl } = req.query, L = String(req.query.l || "");
  if (!w || w.length > 60 || !tl) throw new Error("Kata tidak valid");
  const [d, sd] = await Promise.all([gt(w, tl, ["t", "bd", "ex"]), s ? gt(s, tl, ["t"]) : null]);
  const lang = L || String(d[2] || "");
  const fixed = { iw: "he", jw: "jv", in: "id" };
  let lc = String(lang).split(/[-_]/)[0].toLowerCase(); lc = fixed[lc] || lc;
  const tc = String(tl).split(/[-_]/)[0].toLowerCase(), codes = tc === "zh" ? ["cmn", "zh"] : [tc];
  const [pw, ps, fd] = await Promise.all([
    phon.analyze(w, lang, { rm: true, ip: true }).catch(() => ({ rm: "", ip: "" })),
    s && s.length <= 400 ? phon.analyze(s, lang, { rm: true, ip: false }).catch(() => ({ rm: "", ip: "" })) : { rm: "", ip: "" },
    (lc ? fdLookup(String(w).toLowerCase().replace(/[‘’]/g, "'"), lc) : Promise.resolve(null)).then((r) => ({ r }), (e) => ({ err: e.message })),
  ]);
  const res = { word: w, translation: segs(d), alts: [], examples: [], sentence: s || "", sentenceTr: sd ? segs(sd) : "",
    translit: pw.rm, sentenceTranslit: ps.rm, ipa: pw.ip ? ["/" + pw.ip + "/"] : [], entries: [], arti: [], base: "", dictErr: fd.err || "" };
  if (fd.r) {
    res.base = fd.r.word;
    res.arti = fdArti(fd.r.entries, codes);
    res.entries = fd.r.entries.map((e) => ({
      pos: e.partOfSpeech || "",
      senses: (e.senses || []).filter((x) => x && x.definition).slice(0, 8).map((x) => ({
        d: x.definition,
        ex: (x.examples || []).slice(0, 2).map((y) => (typeof y === "string" ? y : (y && y.text) || "")).filter(Boolean),
      })),
    })).filter((e) => e.senses.length);
    if (!res.ipa.length) {
      const pr = fd.r.entries.flatMap((e) => e.pronunciations || []).find((p) => p && p.text);
      if (pr) res.ipa = [/^[\/\[]/.test(pr.text) ? pr.text : "/" + pr.text + "/"];
    }
  }
  (d[1] || []).forEach((e) => res.alts.push({ pos: e[0], terms: (e[1] || []).slice(0, 5) }));
  const ex = (d[13] && d[13][0]) || [];
  res.examples = ex.slice(0, 3).map((x) => String(x[0]).replace(/<[^>]+>/g, ""));
  if (!res.entries.length && res.examples.length) {
    try {
      const arr = segs(await gt(res.examples.join("\n"), tl, ["t"])).split("\n");
      if (arr.length === res.examples.length) res.exTr = arr;
    } catch (e) {}
  }
  return res;
}));

app.use((req, res) => res.status(404).json({ error: "Tidak ditemukan" }));
// Penanganan galat terakhir (mis. file terlalu besar, JSON rusak) supaya tidak membocorkan jejak tumpukan.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const code = err && err.code === "LIMIT_FILE_SIZE" ? 413 : (err && err.status) || 500;
  if (code >= 500) console.error(err);
  res.status(code).json({ error: code === 413 ? "File terlalu besar." : code >= 500 ? "Terjadi kesalahan di server." : (err.message || "Permintaan tidak valid") });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Buka http://localhost:" + (process.env.PORT || 3000));
  pron.start();
  engines.status().then((st) => {
    console.log("Mesin suara:", JSON.stringify(st));
  }).catch(() => {});
  phon.status().then((st) => console.log("Fonetik:", JSON.stringify(st))).catch(() => {});   // sekaligus memanaskan kamus
});
