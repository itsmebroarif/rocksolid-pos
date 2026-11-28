# Slide Deck Presentasi CASHY Point Of Sales

Slide presentasi berbasis HTML (tanpa dependency) yang bisa dibuka langsung di browser.

## Cara membuka
- Buka `public/presentation/index.html` di browser, atau
- Jalankan `yarn serve` lalu buka `http://localhost:8080/presentation/index.html`.

## Navigasi
- **Keyboard:** `→` / `↓` / `Spasi` / `PageDown` untuk lanjut, `←` / `↑` / `PageUp` untuk mundur, `Home` / `End` untuk awal/akhir.
- **Mobile:** geser kiri/kanan.
- **Tombol:** panah di kanan bawah.
- **Print / PDF:** `Ctrl+P` → Save as PDF (tiap slide jadi satu halaman).

## Isi deck
1. Cover & positioning
2. Masalah sehari-hari usaha kecil
3. Solusi CASHY
4. Kenapa harus menggunakan CASHY (value proposition)
5. Arsitektur & teknologi
6. Peta modul
7. Cara pakai: mulai dari nol
8. Cara pakai: alur transaksi kasir + QRIS
9. Cara pakai: inventory gudang
10. Cara pakai: laporan laba/rugi
11. Cara pakai: tutorial bawaan
12. Keunggulan tambahan
13. Closing & Q&A

Untuk mengubah konten, edit langsung blok `<section class="slide">` di `index.html`.
Warna tema bisa diubah lewat variabel CSS `:root` di bagian `<style>`.
