#!/usr/bin/env python3
"""Ganti judul yang masih berupa ID video dengan judul asli YouTube.

Jalankan dari folder utama proyek (yang berisi folder data/):
    python perbaiki_judul.py                 -> memakai data/index.json
    python perbaiki_judul.py path/index.json
Hanya kolom "title" yang diubah. slug, videoId, dan nama file tetap.
"""
import json, shutil, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path


def judul_youtube(video_id):
    url = "https://www.youtube.com/oembed?" + urllib.parse.urlencode(
        {"url": "https://www.youtube.com/watch?v=" + video_id, "format": "json"})
    for percobaan in range(3):
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                return json.load(r)["title"].strip()
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404):   # video privat / dihapus
                return None
        except (OSError, ValueError, KeyError):
            pass
        time.sleep(2 * (percobaan + 1))
    return None


def simpan(path, isi):
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(json.dumps(isi, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(path)


def main():
    path = Path(sys.argv[1] if len(sys.argv) > 1 else "data/index.json")
    data = json.loads(path.read_text(encoding="utf-8"))
    rusak = [x for x in data["lessons"]
             if x.get("videoId") and x.get("title", "").strip() in ("", x["videoId"])]
    print(len(rusak), "judul perlu diperbaiki")
    if not rusak:
        return

    cadangan = path.with_name(path.name + ".bak")
    if not cadangan.exists():
        shutil.copy2(path, cadangan)

    gagal = []
    for n, pelajaran in enumerate(rusak, 1):
        judul = judul_youtube(pelajaran["videoId"])
        if judul:
            pelajaran["title"] = judul
            print(f"[{n}/{len(rusak)}] {pelajaran['videoId']} -> {judul}")
        else:
            gagal.append(pelajaran["videoId"])
            print(f"[{n}/{len(rusak)}] {pelajaran['videoId']} GAGAL")
        if n % 25 == 0:
            simpan(path, data)
        time.sleep(0.2)
    simpan(path, data)

    print(f"\nSelesai: {len(rusak) - len(gagal)} diperbaiki, {len(gagal)} gagal.")
    if gagal:
        print("Gagal (jalankan lagi, atau cek apakah videonya privat/dihapus):")
        print("\n".join(gagal))


if __name__ == "__main__":
    main()
