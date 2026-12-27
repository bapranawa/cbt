# Kitab Soal CBT Karetu v3.21

Bagian dari repo `cbt`. Frontend kitab bank soal (statis HTML/CSS/JS) — siap deploy ke Vercel.

## Isi

- `index.html` — kerangka halaman
- `styles.css` — tampilan
- `app.js` — router, tampilan mapel, pencarian, cetak, gabung mapel
- `data/kitab.json` — data soal dari spreadsheet CBT (topik, opsi, kunci, ruang pembahasan)
- `vercel.json` — konfigurasi Vercel

## Fitur

1. **Cover & halaman depan** — judul, statistik, kata pengantar, cara membaca.
2. **Daftar isi** — semua mapel dan latihan.
3. **Halaman mapel** — soal per nomor dengan topik, kunci jawaban, dan pembahasan. Bisa dicari, difilter per topik, dan dicetak ke PDF.
4. **Gabung mapel** — centang beberapa mapel lalu "Buat Kitab Gabungan" untuk menyusun satu kitab utuh dengan cover dan daftar isi baru.

## Deploy ke Vercel

- Root directory: `kitab`
- Framework preset: **Other**
- Build command: kosong
- Output directory: `.` (atau kosong)

## Data

`data/kitab.json` dibangkitkan dari spreadsheet CBT:

- Sheet soal berformat JSON di kolom A1.
- Field soal: `id`, `tipe`, `topik`, `q`, `opts`/`pernyataan`/`kunci`.
- Opsi kunci ditandai `*` di data asli, lalu diubah menjadi `benar: true`.
- Field `pembahasan` dibaca bila ada. Saat ini belum diisi, jadi tampil "Pembahasan belum tersedia".

Catatan: gambar `[IMG:nama]` tampil sebagai label nama gambar.
