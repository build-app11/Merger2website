/* Menjalankan pronunciada (pronunciada_serve.py) sebagai proses anak, lalu meneruskan /healthz dan /v1/score
   lewat port server Node. Hasilnya: satu perintah (npm start) dan satu alamat untuk semua fitur.
   Variabel: PRON=off (matikan), PRON_PORT (port internal, bawaan acak), PYTHON (bawaan python3). */
const { spawn } = require("child_process");
const http = require("http");
const net = require("net");
const path = require("path");

const PYTHON = process.env.PYTHON || "python3";
const OFF = process.env.PRON === "off";
const MAX_RESTART = 3;
let child = null, port = 0, restarts = 0, stopping = false;

// Port kosong dipilih otomatis supaya tidak bentrok ("Address already in use") dengan proses lama.
const freePort = () => new Promise((ok, no) => {
  const s = net.createServer();
  s.on("error", no);
  s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => ok(p)); });
});

async function start() {
  if (OFF || stopping) return;
  try { port = +process.env.PRON_PORT || (await freePort()); } catch (e) { return console.log("[pronunciada] tidak bisa memilih port:", e.message); }
  let err = "";
  const c = (child = spawn(PYTHON, [path.join(__dirname, "pronunciada_serve.py"), "--host", "127.0.0.1", "--port", String(port)], { stdio: ["ignore", "ignore", "pipe"] }));
  c.stderr.on("data", (d) => {
    err = (err + d).slice(-4000);
    const t = String(d).split("\n").filter((l) => l && !/"GET \/healthz/.test(l) && !/^pronunciada \+ CORS/.test(l)).join("\n");
    if (t && !/No module named/.test(err)) console.log("[pronunciada]", t);
  });
  c.on("error", (e) => { child = null; console.log("[pronunciada] gagal dijalankan:", e.code === "ENOENT" ? "Python tidak ditemukan (" + PYTHON + ")" : e.message); });
  c.on("exit", (code) => {
    child = null;
    if (stopping) return;
    if (/No module named ['"]?pronunciada/.test(err)) return console.log("[pronunciada] belum terpasang. Jalankan: pip install pronunciada  (lalu npm start lagi). Fitur lain tetap jalan.");
    if (restarts++ >= MAX_RESTART) return console.log("[pronunciada] berhenti berulang kali, tidak dicoba lagi.");
    console.log("[pronunciada] berhenti (kode " + code + "), mencoba lagi...");
    setTimeout(start, 3000);
  });
}

function stop() { stopping = true; if (child) child.kill(); }
process.on("exit", stop);
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(s, () => { stop(); process.kill(process.pid, s); });

// Teruskan permintaan apa adanya ke pronunciada. Header CORS tidak diambil dari Python: diatur server.js (CORS_ORIGIN).
function proxy(req, res) {
  const down = () => { if (!res.headersSent) res.status(503).json({ error: "Server pronunciada belum siap" }); else res.end(); };
  if (!child) return down();
  const headers = {};
  for (const h of ["content-type", "content-length", "transfer-encoding"]) if (req.headers[h]) headers[h] = req.headers[h];
  const up = http.request({ host: "127.0.0.1", port, method: req.method, path: req.originalUrl, headers }, (r) => {
    const out = {};
    for (const h of ["content-type", "content-length"]) if (r.headers[h]) out[h] = r.headers[h];
    res.writeHead(r.statusCode, out);
    r.pipe(res);
  });
  up.on("error", down);
  req.pipe(up);
}

module.exports = { start, stop, proxy };
