# CASHY Point Of Sales

Aplikasi kasir (Point of Sales) + Inventory Management berbasis **Vue 3 + Vuetify 3**,
terinspirasi dari `cashy-pied.vercel.app`, dengan pendekatan **mobile-first**.

## Fitur

- **Halaman (Dashboard)** — hero dengan quick actions, KPI (barang, nilai stok, transaksi,
  laba/rugi), setup progress, aktivitas terakhir, dan ringkasan gudang.
- **Stok Barang** — kelola kategori & barang (nama, harga jual, **harga modal**, stok).
- **Gudang** — inventory management: total unit, nilai inventaris, stok masuk/keluar,
  riwayat mutasi, peringatan stok menipis/habis.
- **Pesanan** — filter kategori, keranjang, qty, cash, kembalian, checkout (stok berkurang
  otomatis & mutasi penjualan tercatat), lalu bisa langsung cetak struk.
- **Laporan** — modal awal, total penjualan, HPP, laba/rugi, saldo akhir, log transaksi
  dan rincian laba per barang, ekspor CSV.
- **Histori** — riwayat transaksi, detail, pengurutan, dan cetak struk.
- **Tutorial** — modul bertab (Mulai dari 0, Kasir, Gudang, Laporan, Pengaturan) dengan
  langkah yang punya tombol langsung ke halaman terkait.
- **Setelan** — identitas usaha untuk struk, backup/restore JSON, ekspor CSV, hapus data,
  tema warna, dan kontak developer.
- **Tampilan** — light/dark mode bawaan Vuetify (tersimpan), animasi halus pada halaman,
  kartu, dan dialog, alert kontekstual, serta dialog bergaya elegan.
- **Struk** — kertas thermal dengan font monospace, header metadata badan usaha,
  rincian item, total/cash/kembalian, footer, dan barcode. Bisa dicetak lewat `window.print()`.

## Komponen reusable

`src/components/` berisi komponen yang dipakai berulang:

| Komponen | Fungsi |
| --- | --- |
| `PageShell` | wrapper halaman + padding aman bottom nav |
| `SectionHeader` | judul bagian + slot aksi |
| `SectionDivider` | horizontal rules berlabel |
| `StatCard` | kartu statistik (opsional link) |
| `BaseDialog` | dialog dasar dengan transisi elegan |
| `ConfirmDialog` | konfirmasi hapus di atas `BaseDialog` |
| `AppAlert` | alert info/success/warning/error |
| `SortControl` | sort dropdown (desktop) / bottom sheet (mobile) |
| `CartPanel` | keranjang kasir (panel desktop & bottom sheet mobile) |
| `ReceiptPaper` / `ReceiptDialog` | struk & dialog cetak |
| `ThemeSwatches` | pemilih warna aksen |
| `StatusChip` | badge stok menipis/habis |
| `TutorialStep` | langkah tutorial |

## Perintah

```bash
yarn install
yarn serve   # development → http://localhost:8080
yarn build   # production → dist/
```

> **Catatan Node 26:** file `.yarnrc` mengaktifkan `--ignore-engines true` karena
> `@achrinza/node-ipc` (dependensi `@vue/cli-shared-utils`) belum mendeklarasikan
> dukungan engine Node 26, sehingga `yarn install` tanpa pengaturan ini gagal.

## Presentasi

Slide deck untuk presentasi project (cara pakai + value proposition) ada di
[`public/presentation/index.html`](public/presentation/index.html). Buka langsung di browser,
lewat `http://localhost:8080/presentation/index.html`, atau cetak ke PDF dengan `Ctrl+P`.

## SEO / share link

`public/index.html` berisi metadata Open Graph dan Twitter Card (judul, deskripsi, gambar,
canonical) agar tautan terbaca rapi saat dibagikan ke WhatsApp. `src/plugins/seo.js`
memperbarui metadata tersebut per halaman. Saat deploy ke domain tetap, ganti nilai
`og:url` dan `link rel="canonical"` di `index.html` dengan alamat produksi.
