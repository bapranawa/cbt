# CBT Karetu v3.21

Frontend bank soal CBT. Situs statis (HTML, CSS, JS, JSON) — siap deploy ke Vercel.

## Isi

- `index.html` — kerangka halaman
- `styles.css` — tampilan
- `app.js` — router, tampilan mapel, pencarian, cetak, gabung mapel
- `data/soal.json` — data soal dari spreadsheet CBT (topik, opsi, kunci, ruang pembahasan)
- `vercel.json` — konfigurasi Vercel
- `portal-lama.html` — portal ujian lama (disimpan, tidak dipakai)

## Fitur

1. **Beranda** — judul, statistik, kata pengantar, cara membaca, daftar isi.
2. **Daftar isi** — semua mapel dan latihan.
3. **Halaman mapel** — soal per nomor dengan topik, kunci jawaban, dan pembahasan. Bisa dicari, difilter per topik, dan dicetak ke PDF.
4. **Gabung mapel** — centang beberapa mapel lalu "Buat Gabungan" untuk menyusun satu kumpulan soal utuh.
5. **Vercel** — data soal diambil dari GitHub Pages bila file lokal tidak ada.
