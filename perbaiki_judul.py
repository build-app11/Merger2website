#!/usr/bin/env python3
"""Ganti judul yang masih berupa ID video dengan judul asli YouTube (tanpa API key).

    python3 perbaiki_judul.py data/index.json
Hanya kolom "title" yang diubah. slug, videoId, dan nama file tetap.
"""
import json, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path


def ambil_judul(video_id):
    """Coba YouTube dulu, lalu noembed.com (layanan pihak ketiga, tanpa kunci)."""
    video = "https://www.youtube.com/watch?v=" + video_id
    alasan = []
    for nama, alamat in (("youtube", "https://www.youtube.com/oembed?format=json&"),
                         ("noembed", "https://noembed.com/embed?")):
        req = urllib.request.Request(alamat + urllib.parse.urlencode({"url": video}),
                                     headers={"User-Agent": "Mozilla/5.0"})
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                hasil = json.load(r)
            if str(hasil.get("title", "")).strip():
                return hasil["title"].strip(), ""
            alasan.append(f"{nama}: {hasil.get('error', 'tanpa judul')}")
        except urllib.error.HTTPError as e:
            alasan.append(f"{nama}: HTTP {e.code}")
        except (OSError, ValueError) as e:
            alasan.append(f"{nama}: {e}")
    return None, "; ".join(alasan)


def simpan(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    path = Path(sys.argv[1] if len(sys.argv) > 1 else "data/index.json")
    data = json.loads(path.read_text(encoding="utf-8"))
    rusak = [x for x in data["lessons"]
             if x.get("videoId") and x.get("title", "").strip() in ("", x["videoId"])]
    print(len(rusak), "judul perlu diperbaiki", flush=True)

    berhasil = 0
    for n, pelajaran in enumerate(rusak, 1):
        judul, alasan = ambil_judul(pelajaran["videoId"])
        if judul:
            pelajaran["title"] = judul
            berhasil += 1
        print(f"[{n}/{len(rusak)}] {pelajaran['videoId']} -> {judul or 'GAGAL (' + alasan + ')'}", flush=True)
        time.sleep(1)
    if berhasil:
        simpan(path, data)

    print(f"Selesai: {berhasil} diperbaiki, {len(rusak) - berhasil} gagal.")
    if rusak and not berhasil:
        sys.exit("Tidak ada judul yang berhasil diambil.")


if __name__ == "__main__":
    main()
