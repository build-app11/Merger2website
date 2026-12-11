/* npm run semua : satu perintah untuk memasang yang belum ada (paket Node + Supertonic, Pocket TTS, Piper,
   pronunciada) lalu menjalankan server. Paket Python dipasang di folder .venv milik proyek.
   Jalankan lagi kapan saja: yang sudah terpasang dilewati. */
const { spawn, spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const WIN = process.platform === "win32";
const BIN = path.join(ROOT, ".venv", WIN ? "Scripts" : "bin");
const PY = path.join(BIN, WIN ? "python.exe" : "python");
const run = (cmd, args, opt) => spawnSync(cmd, args, Object.assign({ cwd: ROOT, stdio: "inherit" }, opt)).status === 0;
const quiet = (cmd, args) => run(cmd, args, { stdio: "ignore" });
const say = (t) => console.log("[semua] " + t);
const stopIf = (bad, t) => { if (bad) { console.error("[semua] " + t); process.exit(1); } };

// 1. Paket Node
if (!fs.existsSync(path.join(ROOT, "node_modules", "express"))) {
  say("memasang paket Node (npm install)...");
  stopIf(!run("npm", ["install"], { shell: WIN }), "npm install gagal.");
}

// 2. Lingkungan Python (.venv)
if (!quiet(PY, ["-m", "pip", "--version"])) {
  const OK = "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)";
  const sys = [process.env.PYTHON, "python3", "python"].filter(Boolean).find((p) => quiet(p, ["-c", OK]));
  stopIf(!sys, "Python 3.10 atau lebih baru tidak ditemukan. Pasang dulu, atau isi PYTHON=/path/ke/python.");
  say("membuat .venv...");
  stopIf(!run(sys, ["-m", "venv", "--clear", ".venv"]), "gagal membuat .venv (di Debian/Ubuntu: sudo apt install python3-venv).");
}

// 3. Mesin suara dan pronunciada. Satu gagal tidak menghentikan yang lain.
const failed = [];
for (const [mod, pkg] of [["supertonic", "supertonic"], ["pocket_tts", "pocket-tts"], ["piper", "piper-tts"], ["pronunciada", "pronunciada"]]) {
  if (quiet(PY, ["-c", "import " + mod])) continue;
  say("memasang " + pkg + " (sekali saja, bisa beberapa menit)...");
  // Linux: ambil PyTorch versi CPU dulu, karena bawaan pip adalah versi GPU yang berukuran beberapa GB.
  if (mod === "pocket_tts" && process.platform === "linux" && !quiet(PY, ["-c", "import torch"])) {
    run(PY, ["-m", "pip", "install", "-q", "torch", "--index-url", "https://download.pytorch.org/whl/cpu"]);
  }
  if (!run(PY, ["-m", "pip", "install", "-q", pkg]) || !quiet(PY, ["-c", "import " + mod])) failed.push(pkg);
}
if (failed.length) say("GAGAL dipasang: " + failed.join(", ") + ". Server tetap dijalankan tanpa itu; jalankan lagi untuk mencoba ulang.");

// 4. Server (Supertonic, Pocket, Piper, dan pronunciada semua lewat port ini)
const env = Object.assign({}, process.env, { PYTHON: PY });
const piper = path.join(BIN, WIN ? "piper.exe" : "piper");
if (!env.PIPER_BIN && fs.existsSync(piper)) env.PIPER_BIN = piper;
const server = spawn(process.execPath, ["--expose-gc", "server.js"], { cwd: ROOT, stdio: "inherit", env });
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, () => server.kill(s));
server.on("exit", (code) => process.exit(code || 0));
