<template>
  <PageShell>
    <!-- Hero -->
    <div class="dash-hero pa-5 pa-sm-7 mb-2 anim-rise">
      <div class="hero-left">
        <div class="text-overline font-weight-bold hero-overline">Point of Sales · Inventory</div>
        <h1 class="text-h5 text-sm-h4 font-weight-bold mt-1 hero-title">
          Selamat datang di Cashy Point Of Sales
        </h1>
        <p class="text-body-2 hero-subtitle mt-2 mb-4">
          Silahkan Gunakan Aplikasi Ini Untuk Melakukan Sebuah Transaksi Disini Dan Jangan Lupa Support Kami
        </p>
        <div class="d-flex flex-wrap ga-2">
          <v-btn to="/order" color="white" class="text-none font-weight-bold hero-btn" prepend-icon="mdi-cart-outline">
            Buat Pesanan
          </v-btn>
          <v-btn to="/items" variant="outlined" class="text-none font-weight-bold hero-btn-outline" prepend-icon="mdi-plus">
            Tambah Barang
          </v-btn>
          <v-btn to="/inventory" variant="outlined" class="text-none font-weight-bold hero-btn-outline" prepend-icon="mdi-warehouse">
            Buka Gudang
          </v-btn>
          <v-btn to="/tutorial" variant="outlined" class="text-none font-weight-bold hero-btn-outline" prepend-icon="mdi-help-circle-outline">
            Panduan
          </v-btn>
        </div>
      </div>

      <div class="hero-right">
        <div class="d-flex align-center ga-3 justify-end">
          <div class="text-right">
            <div class="text-h4 font-weight-black text-white lh-tight">100%</div>
            <div class="text-caption hero-muted">Free &amp; Open Source</div>
            <a href="https://github.com/" target="_blank" rel="noopener" class="text-caption hero-link d-inline-block mt-1">
              View The Developer
            </a>
          </div>
          <div class="avatar-wrap">
            <div class="avatar-art text-white font-weight-bold">CA</div>
            <span class="online-dot" />
          </div>
        </div>
      </div>
    </div>

    <!-- Alerts -->
    <AppAlert
      v-if="!store.state.items.length"
      type="info"
      title="Mulai dari stok barang"
      text="Tambahkan kategori dan barang pertama agar aplikasi kasir dan gudang siap digunakan."
    >
      <v-btn to="/items" size="small" color="var(--app-accent)" class="text-none mt-3">Tambah Barang</v-btn>
    </AppAlert>
    <AppAlert
      v-if="outOfStockCount"
      type="error"
      :title="`${outOfStockCount} barang stok habis`"
      text="Segera lakukan restock agar transaksi tidak terhambat."
    >
      <v-btn to="/inventory" size="small" color="error" variant="tonal" class="text-none mt-3">Buka Gudang</v-btn>
    </AppAlert>
    <AppAlert
      v-if="lowStockCount"
      type="warning"
      :title="`${lowStockCount} barang stok menipis`"
      text="Periksa persediaan dan catat stok masuk melalui modul gudang."
    >
      <v-btn to="/inventory" size="small" color="warning" variant="tonal" class="text-none mt-3">Periksa Stok</v-btn>
    </AppAlert>

    <!-- KPI cards -->
    <div class="kpi-grid mb-1">
      <div v-for="(kpi, index) in kpis" :key="kpi.label" class="anim-rise" :style="{ animationDelay: `${index * 60}ms` }">
        <StatCard v-bind="kpi" />
      </div>
    </div>

    <SectionDivider label="Progres & Aktivitas" icon="mdi-chart-box-outline" />

    <v-row class="g-4">
      <!-- Setup progress -->
      <v-col cols="12" md="5">
        <v-card class="setup-card pa-5 pa-sm-6 h-100 anim-rise" elevation="0">
          <div class="d-flex justify-space-between align-center mb-4">
            <h3 class="text-subtitle-1 font-weight-bold mb-0">Setup Progress</h3>
            <span class="text-caption text-medium-emphasis">{{ progress }}% selesai</span>
          </div>

          <div class="d-flex align-center ga-4 mb-4">
            <v-progress-circular
              :model-value="progress"
              :size="62"
              :width="7"
              color="#2fb67a"
              bg-color="rgba(0,0,0,.08)"
              class="flex-shrink-0"
            >
              <span class="text-caption font-weight-bold text-app">{{ progress }}%</span>
            </v-progress-circular>
            <div>
              <div class="text-body-2 font-weight-medium">Progres setup aplikasi</div>
              <div class="text-caption text-medium-emphasis">Lengkapi 4 langkah singkat untuk mulai bertransaksi.</div>
            </div>
          </div>

          <div class="step-list">
            <v-list-item v-for="step in steps" :key="step.label" :to="step.to" class="step-item px-0 mb-1" link>
              <template #prepend>
                <span class="check-box" :class="{ 'check-box--done': step.done }">
                  <v-icon v-if="step.done" icon="mdi-check" size="14" color="white" />
                </span>
              </template>
              <v-list-item-title class="text-body-2">{{ step.label }}</v-list-item-title>
              <template #append>
                <v-icon icon="mdi-chevron-right" size="18" color="medium-emphasis" />
              </template>
            </v-list-item>
          </div>
        </v-card>
      </v-col>

      <!-- Recent activity -->
      <v-col cols="12" md="7">
        <v-card class="pa-5 pa-sm-6 h-100 anim-rise" variant="outlined">
          <div class="d-flex justify-space-between align-center mb-4">
            <h3 class="text-subtitle-1 font-weight-bold mb-0">Aktivitas Terbaru</h3>
            <v-btn to="/history" variant="text" size="small" color="var(--app-accent)" class="text-none text-caption">
              Lihat semua
            </v-btn>
          </div>

          <v-row class="g-4">
            <v-col cols="12" sm="6">
              <div class="text-caption font-weight-bold text-uppercase activity-label mb-2">Transaksi terakhir</div>
              <div v-if="recentTransactions.length">
                <div v-for="trx in recentTransactions" :key="trx.id" class="activity-row d-flex justify-space-between align-center ga-2 py-2">
                  <div class="min-width-0">
                    <div class="text-body-2 font-weight-medium text-truncate">{{ formatDate(trx.date) }}</div>
                    <div class="text-caption text-medium-emphasis">{{ trx.items.length }} item</div>
                  </div>
                  <span class="text-caption font-weight-bold flex-shrink-0" style="color: var(--app-accent)">
                    {{ formatRupiah(trx.total) }}
                  </span>
                </div>
              </div>
              <div v-else class="text-body-2 text-medium-emphasis py-3">Belum ada transaksi.</div>
            </v-col>

            <v-col cols="12" sm="6">
              <div class="text-caption font-weight-bold text-uppercase activity-label mb-2">Mutasi stok terakhir</div>
              <div v-if="recentMovements.length">
                <div v-for="movement in recentMovements" :key="movement.id" class="activity-row d-flex justify-space-between align-center ga-2 py-2">
                  <div class="min-width-0">
                    <div class="text-body-2 font-weight-medium text-truncate">{{ movement.itemName }}</div>
                    <div class="text-caption text-medium-emphasis">{{ movement.note }}</div>
                  </div>
                  <v-chip :color="movement.type === 'in' ? 'success' : movement.type === 'sale' ? 'primary' : 'warning'" size="x-small" variant="tonal" class="flex-shrink-0">
                    {{ movement.type === 'in' ? '+' : '−' }}{{ movement.qty }}
                  </v-chip>
                </div>
              </div>
              <div v-else class="text-body-2 text-medium-emphasis py-3">Belum ada mutasi stok.</div>
            </v-col>
          </v-row>
        </v-card>
      </v-col>
    </v-row>

    <SectionDivider label="Inventory Management System" subtitle="modul tim gudang" icon="mdi-warehouse" />

    <!-- Inventory panel -->
    <v-card class="inventory-card pa-5 pa-sm-6 anim-rise" variant="outlined">
      <div class="d-flex justify-space-between align-start ga-3 flex-wrap mb-5">
        <div>
          <h3 class="text-subtitle-1 font-weight-bold mb-1">Ringkasan Gudang</h3>
          <div class="text-caption text-medium-emphasis">
            Modul inventory melengkapi kasir untuk pencatatan stok oleh tim gudang.
          </div>
        </div>
        <v-btn to="/inventory" color="var(--app-accent)" size="small" class="text-none font-weight-bold" prepend-icon="mdi-arrow-right">
          Kelola Inventaris
        </v-btn>
      </div>

      <v-row class="g-3 mb-4">
        <v-col v-for="tile in inventoryTiles" :key="tile.label" cols="12" sm="4">
          <div class="inventory-tile pa-4">
            <div class="d-flex align-center ga-2">
              <v-icon :icon="tile.icon" :color="tile.color" size="19" />
              <span class="text-caption text-medium-emphasis">{{ tile.label }}</span>
            </div>
            <div class="text-h6 font-weight-bold mt-2 text-app">{{ tile.value }}</div>
            <div class="text-caption text-medium-emphasis">{{ tile.hint }}</div>
          </div>
        </v-col>
      </v-row>

      <div class="text-caption font-weight-bold text-uppercase activity-label mb-3">Barang stok menipis</div>
      <div v-if="lowStockItems.length">
        <div v-for="item in lowStockPreview" :key="item.id" class="low-stock-row d-flex align-center ga-3 py-2">
          <v-avatar color="warning" variant="tonal" size="34" class="flex-shrink-0">
            <v-icon icon="mdi-alert-outline" size="18" />
          </v-avatar>
          <div class="flex-grow-1 min-width-0">
            <div class="text-body-2 font-weight-medium text-truncate">{{ item.name }}</div>
            <v-progress-linear :model-value="Math.min(100, (item.stock / 20) * 100)" color="warning" height="4" rounded class="mt-1" />
          </div>
          <span class="text-caption font-weight-bold text-warning flex-shrink-0">{{ item.stock }} unit</span>
        </div>
        <div v-if="lowStockItems.length > 3" class="text-caption text-medium-emphasis mt-2 pt-2 low-stock-more">
          +{{ lowStockItems.length - 3 }} barang lainnya perlu diperiksa
        </div>
      </div>
      <div v-else class="d-flex align-center ga-2 text-body-2 text-success pa-3 safe-stock">
        <v-icon icon="mdi-check-circle-outline" size="20" />
        Semua stok dalam kondisi aman.
      </div>
    </v-card>
  </PageShell>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { formatRupiah, formatNumber, formatDate } from '../store'
import AppAlert from '../components/AppAlert.vue'
import PageShell from '../components/PageShell.vue'
import SectionDivider from '../components/SectionDivider.vue'
import StatCard from '../components/StatCard.vue'

const store = useStore()
const progress = computed(() => store.getters.setupProgress)
const lowStockCount = computed(() => store.getters.lowStockItems.length)
const outOfStockCount = computed(() => store.getters.outOfStockItems.length)

const kpis = computed(() => [
  { label: 'Total Barang', value: formatNumber(store.state.items.length), hint: `${formatNumber(store.state.categories.length)} kategori`, icon: 'mdi-package-variant-closed', color: 'primary' },
  { label: 'Nilai Stok', value: formatRupiah(store.getters.totalStockValue), hint: 'Estimasi persediaan', icon: 'mdi-cash', color: 'success' },
  { label: 'Transaksi', value: formatNumber(store.state.history.length), hint: 'Lihat histori', icon: 'mdi-receipt-text-outline', color: 'warning', to: '/history' },
  { label: 'Laba / Rugi', value: formatRupiah(store.getters.grossProfit), hint: 'Buka laporan', icon: 'mdi-chart-line', color: store.getters.grossProfit >= 0 ? 'success' : 'error', to: '/report' }
])

const steps = computed(() => [
  { label: 'Set Categories', done: store.state.categories.length > 0, to: '/items' },
  { label: 'Add Items', done: store.state.items.length > 0, to: '/items' },
  { label: 'Take Orders', done: store.state.history.length > 0, to: '/order' },
  { label: 'Backup your data', done: store.state.backedUp, to: '/settings' }
])

const recentTransactions = computed(() => store.getters.sortedHistory.slice(0, 3))
const recentMovements = computed(() => store.getters.sortedMovements.slice(0, 3))

const lowStockItems = computed(() => store.getters.lowStockItems)
const lowStockPreview = computed(() => lowStockItems.value.slice(0, 3))
const inventoryTiles = computed(() => [
  { label: 'Stok Menipis', value: String(lowStockItems.value.length), hint: `≤ 5 unit tersisa`, icon: 'mdi-alert-outline', color: 'warning' },
  { label: 'Stok Habis', value: String(store.getters.outOfStockItems.length), hint: 'Perlu segera di-restock', icon: 'mdi-close-circle-outline', color: 'error' },
  { label: 'Total Unit', value: formatNumber(store.getters.totalStockQty), hint: 'Seluruh barang di gudang', icon: 'mdi-warehouse', color: 'primary' }
])
</script>

<style scoped>
.dash-hero {
  position: relative;
  overflow: hidden;
  border-radius: 18px;
  background: linear-gradient(120deg, #1f2033 0%, #2a2b48 55%, var(--app-accent) 165%);
  color: #fff;
}

.dash-hero::after {
  content: '';
  position: absolute;
  width: 230px;
  height: 230px;
  right: -70px;
  top: -110px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  pointer-events: none;
}

.hero-left {
  position: relative;
  z-index: 1;
  max-width: 630px;
}

.hero-right {
  position: relative;
  z-index: 1;
}

.hero-overline {
  color: rgba(255, 255, 255, 0.7);
  letter-spacing: 0.12em;
}

.hero-title {
  line-height: 1.25;
}

.hero-subtitle {
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.6;
  max-width: 58ch;
}

.hero-muted {
  color: rgba(255, 255, 255, 0.72);
}

.hero-link {
  color: #aab6ff;
  text-decoration: underline;
}

.hero-btn {
  color: #1f2033;
  letter-spacing: 0;
}

.hero-btn-outline {
  color: #fff !important;
  border-color: rgba(255, 255, 255, 0.5) !important;
  letter-spacing: 0;
}

.avatar-wrap {
  position: relative;
  width: 52px;
  height: 52px;
  flex-shrink: 0;
}

.avatar-art {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.3);
  letter-spacing: 1px;
}

.online-dot {
  position: absolute;
  right: 0;
  top: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #2fb67a;
  border: 2px solid #1f2033;
}

.lh-tight {
  line-height: 1.1;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.setup-card {
  background: var(--app-surface-muted) !important;
}

.min-width-0 {
  min-width: 0;
}

.step-item {
  min-height: 40px;
  border-radius: 8px;
  transition: background 0.15s ease;
}

.step-item:hover {
  background: var(--app-hover);
}

.check-box {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  background: rgba(128, 128, 128, 0.45);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-right: 14px;
  flex-shrink: 0;
  transition: background 0.15s ease;
}

.check-box--done {
  background: #2fb67a;
}

.activity-label {
  color: #8a9099;
  letter-spacing: 0.08em;
}

.activity-row + .activity-row {
  border-top: 1px solid var(--app-border);
}

.inventory-card {
  border-color: var(--app-border) !important;
  background: var(--app-surface);
}

.inventory-tile {
  border: 1px solid var(--app-border);
  border-radius: 12px;
  background: var(--app-surface);
  height: 100%;
}

.low-stock-row + .low-stock-row {
  border-top: 1px solid var(--app-border);
}

.low-stock-more {
  border-top: 1px solid var(--app-border);
}

.safe-stock {
  background: rgba(47, 182, 122, 0.08);
  border-radius: 10px;
}

@media (max-width: 959px) {
  .hero-right {
    margin-top: 20px;
  }

  .hero-right .d-flex {
    justify-content: flex-start !important;
  }

  .hero-right .text-right {
    text-align: left !important;
  }
}
</style>
