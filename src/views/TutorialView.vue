<template>
  <PageShell bottom-pad>
    <!-- Hero -->
    <div class="tutorial-hero pa-5 pa-sm-7 mb-2 anim-rise">
      <div class="text-overline font-weight-bold hero-overline">Panduan aplikasi</div>
      <h1 class="text-h5 text-sm-h4 font-weight-bold mt-1">Belajar pakai CASHY dari nol</h1>
      <p class="text-body-2 hero-subtitle mt-2 mb-0">
        Ikuti langkah singkat di setiap tab. Semua tutorial punya tombol langsung ke halaman yang dibahas.
      </p>
    </div>

    <AppAlert type="info" title="Mulai dari tab Pertama" text="Jalankan langkah 1–5 sekali saja saat pertama kali memakai aplikasi, lalu gunakan tab Kasir untuk transaksi harian." />

    <v-card class="tutorial-card" variant="outlined">
      <v-tabs v-model="tab" color="var(--app-accent)" show-arrows class="tutorial-tabs">
        <v-tab v-for="item in tabs" :key="item.value" :value="item.value" class="text-none">
          <v-icon :icon="item.icon" start size="18" />
          {{ item.label }}
        </v-tab>
      </v-tabs>

      <v-window v-model="tab">
        <v-window-item v-for="item in tabs" :key="item.value" :value="item.value">
          <div class="pa-4 pa-sm-6">
            <SectionHeader :title="item.title" :subtitle="item.subtitle" />
            <div class="step-list">
              <TutorialStep
                v-for="(step, index) in steps[item.value]"
                :key="step.title"
                :number="index + 1"
                :icon="step.icon"
                :color="step.color || 'primary'"
                :title="step.title"
                :description="step.description"
                :tips="step.tips || []"
                :to="step.to"
                :action-label="step.actionLabel"
                class="mb-3 anim-rise"
                :style="{ animationDelay: `${index * 55}ms` }"
              />
            </div>
          </div>
        </v-window-item>
      </v-window>
    </v-card>

    <SectionDivider label="Ringkasan Alur" subtitle="kasir → gudang → laporan" icon="mdi-map-marker-path" />
    <v-card class="pa-4 pa-sm-5 flow-card" variant="outlined">
      <div class="d-flex flex-wrap align-center justify-center ga-3">
        <span v-for="(item, index) in flow" :key="item.label" class="d-flex align-center ga-3">
          <v-chip :color="item.color" variant="tonal" class="text-none font-weight-bold" :prepend-icon="item.icon">
            {{ item.label }}
          </v-chip>
          <v-icon v-if="index < flow.length - 1" icon="mdi-arrow-right" size="18" color="medium-emphasis" />
        </span>
      </div>
    </v-card>
  </PageShell>
</template>

<script setup>
import { ref } from 'vue'
import AppAlert from '../components/AppAlert.vue'
import PageShell from '../components/PageShell.vue'
import SectionDivider from '../components/SectionDivider.vue'
import SectionHeader from '../components/SectionHeader.vue'
import TutorialStep from '../components/TutorialStep.vue'

const tab = ref('mulai')

const tabs = [
  { value: 'mulai', label: 'Mulai dari 0', title: 'Langkah pertama', subtitle: 'Siapkan aplikasi sebelum digunakan sehari-hari', icon: 'mdi-numeric-1-circle-outline' },
  { value: 'kasir', label: 'Kasir', title: 'Transaksi kasir', subtitle: 'Dari memilih barang sampai cetak struk', icon: 'mdi-cart-outline' },
  { value: 'gudang', label: 'Gudang', title: 'Inventory management', subtitle: 'Kelola stok untuk tim gudang', icon: 'mdi-warehouse' },
  { value: 'laporan', label: 'Laporan', title: 'Laba / rugi', subtitle: 'Modal awal, harga modal, dan keuntungan', icon: 'mdi-chart-line' },
  { value: 'pengaturan', label: 'Pengaturan', title: 'Pengaturan aplikasi', subtitle: 'Backup, tema, dan identitas usaha', icon: 'mdi-cog-outline' }
]

const steps = {
  mulai: [
    { icon: 'mdi-shape-outline', title: 'Buat kategori', description: 'Kelompokkan barang agar mudah dicari saat transaksi.', tips: ['Buka Stok Barang', 'Tekan Add Category', 'Isi nama, lalu Simpan'], to: '/items', actionLabel: 'Buka Stok Barang' },
    { icon: 'mdi-package-variant-closed', title: 'Tambah barang & harga modal', description: 'Isi nama barang, harga jual, stok, dan harga modal per unit.', tips: ['Harga jual dipakai saat kasir', 'Harga modal dipakai untuk menghitung laba'], to: '/items', actionLabel: 'Tambah Barang' },
    { icon: 'mdi-warehouse', title: 'Catat stok awal', description: 'Stok yang diisi saat menambah barang otomatis tercatat sebagai mutasi masuk.', tips: ['Cek total unit di halaman Gudang', 'Gunakan tombol Masuk untuk restock'], to: '/inventory', actionLabel: 'Buka Gudang' },
    { icon: 'mdi-wallet-outline', title: 'Atur modal awal', description: 'Isi dana awal usaha di halaman Laporan sebagai dasar saldo akhir.', tips: ['Modal awal bisa diubah kapan saja'], to: '/report', actionLabel: 'Atur Modal Awal' },
    { icon: 'mdi-download', title: 'Backup data', description: 'Unduh salinan data agar aman jika perangkat diganti.', tips: ['File backup berformat JSON', 'Simpan di tempat yang aman'], to: '/settings', actionLabel: 'Buka Setelan' },
    { icon: 'mdi-cart-outline', title: 'Coba transaksi pertama', description: 'Buat pesanan sederhana untuk memastikan seluruh alur berjalan.', tips: ['Pilih item', 'Isi cash', 'Tekan Checkout'], to: '/order', actionLabel: 'Buat Pesanan' }
  ],
  kasir: [
    { icon: 'mdi-view-grid-outline', title: 'Buka halaman Pesanan', description: 'Filter kategori dengan tombol Show All atau pilih kategori tertentu.', to: '/order', actionLabel: 'Buka Pesanan' },
    { icon: 'mdi-cursor-pointer', title: 'Pilih barang', description: 'Ketuk kartu barang untuk menambahkannya ke keranjang. Jumlah bisa diatur di keranjang.', tips: ['Di mobile, keranjang ada di tombol bawah', 'Di desktop, keranjang ada di sisi kanan'], to: '/order' },
    { icon: 'mdi-cash-register', title: 'Pilih metode pembayaran', description: 'Di wizard checkout pilih Tunai atau QRIS.', tips: ['Tunai: isi uang cash, kembalian dihitung otomatis', 'QRIS: customer scan gambar QRIS dari Setelan'], to: '/order' },
    { icon: 'mdi-qrcode', title: 'Bayar dengan QRIS', description: 'Pastikan QRIS sudah diunggah agar bisa ditampilkan untuk di-scan customer.', to: '/settings', actionLabel: 'Atur QRIS' },
    { icon: 'mdi-check-circle-outline', title: 'Checkout', description: 'Tekan Checkout untuk tunai atau Konfirmasi QRIS. Stok berkurang otomatis dan mutasi tercatat.', to: '/order' },
    { icon: 'mdi-printer', title: 'Cetak struk', description: 'Buka Histori, tekan ikon printer pada transaksi, lalu pilih Cetak.', tips: ['Struk memakai font kertas thermal', 'Identitas usaha diatur di Setelan'], to: '/history', actionLabel: 'Buka Histori' }
  ],
  gudang: [
    { icon: 'mdi-format-list-bulleted', title: 'Lihat daftar stok', description: 'Pantau jumlah unit, nilai inventaris, dan status tiap barang.', to: '/inventory', actionLabel: 'Buka Gudang' },
    { icon: 'mdi-arrow-down-bold', title: 'Catat stok masuk', description: 'Tekan tombol Masuk pada barang, isi jumlah dan catatan sumber barang.', tips: ['Contoh catatan: Restock supplier'], to: '/inventory' },
    { icon: 'mdi-arrow-up-bold', title: 'Catat stok keluar', description: 'Tekan tombol Keluar untuk barang yang dipakai atau dipindah, bukan untuk penjualan.', tips: ['Penjualan kasir tercatat otomatis'], to: '/inventory' },
    { icon: 'mdi-alert-outline', title: 'Pantau alert stok', description: 'Alert muncul otomatis saat stok menipis atau habis di dashboard dan halaman terkait.', to: '/' },
    { icon: 'mdi-history', title: 'Riwayat mutasi', description: 'Semua pergerakan stok bisa difilter berdasarkan masuk, keluar, atau penjualan.', to: '/inventory', actionLabel: 'Lihat Mutasi' }
  ],
  laporan: [
    { icon: 'mdi-package-variant-closed', title: 'Isi harga modal', description: 'Edit setiap barang di Stok Barang dan isi kolom Harga Modal.', to: '/items', actionLabel: 'Edit Barang' },
    { icon: 'mdi-wallet-outline', title: 'Atur modal awal', description: 'Tentukan dana awal usaha di halaman Laporan.', to: '/report', actionLabel: 'Atur Modal' },
    { icon: 'mdi-chart-line', title: 'Baca laporan laba/rugi', description: 'Penjualan dikurangi total modal (HPP) menghasilkan laba atau rugi. Saldo akhir = modal awal + laba/rugi.', to: '/report', actionLabel: 'Buka Laporan' },
    { icon: 'mdi-file-excel-outline', title: 'Ekspor laporan', description: 'Unduh CSV berisi log transaksi lengkap dengan modal dan laba per item.', to: '/report' }
  ],
  pengaturan: [
    { icon: 'mdi-download', title: 'Backup & restore', description: 'Unduh data JSON dan kembalikan lagi bila diperlukan.', to: '/settings', actionLabel: 'Buka Setelan' },
    { icon: 'mdi-qrcode', title: 'Unggah QRIS', description: 'Tambahkan gambar QRIS agar customer bisa scan saat pembayaran di wizard checkout.', to: '/settings', actionLabel: 'Unggah QRIS' },
    { icon: 'mdi-palette', title: 'Ganti warna aksen', description: 'Pilih salah satu swatch warna di sidebar desktop atau halaman Setelan.', to: '/settings' },
    { icon: 'mdi-weather-night', title: 'Mode terang / gelap', description: 'Gunakan tombol matahari/bulan di kanan atas header.', tips: ['Preferensi tersimpan otomatis'] },
    { icon: 'mdi-card-text-outline', title: 'Identitas usaha', description: 'Isi nama, alamat, telepon, email, NPWP, dan pesan footer untuk dicetak di struk.', to: '/settings', actionLabel: 'Atur Identitas Usaha' }
  ]
}

const flow = [
  { label: 'Stok Barang', icon: 'mdi-package-variant-closed', color: 'primary' },
  { label: 'Kasir', icon: 'mdi-cart-outline', color: 'success' },
  { label: 'Gudang', icon: 'mdi-warehouse', color: 'info' },
  { label: 'Laporan', icon: 'mdi-chart-line', color: 'warning' }
]
</script>

<style scoped>
.tutorial-hero {
  border-radius: 18px;
  color: #fff;
  background: linear-gradient(120deg, #1f2033 0%, #2b2c4a 55%, var(--app-accent) 165%);
}

.hero-overline {
  color: rgba(255, 255, 255, 0.7);
  letter-spacing: 0.12em;
}

.hero-subtitle {
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.6;
  max-width: 62ch;
}

.tutorial-card {
  border-color: var(--app-border);
  background: var(--app-surface);
  overflow: hidden;
}

.tutorial-tabs {
  border-bottom: 1px solid var(--app-border);
}

.step-list {
  max-width: 880px;
}

.flow-card {
  border-color: var(--app-border);
  background: var(--app-surface-soft);
}
</style>
