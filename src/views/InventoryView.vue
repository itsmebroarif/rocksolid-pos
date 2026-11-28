<template>
  <PageShell bottom-pad>


    <!-- Summary tiles -->
    <div class="summary-grid mb-1">
      <div v-for="(stat, index) in stats" :key="stat.label" class="anim-rise" :style="{ animationDelay: `${index * 60}ms` }">
        <StatCard :label="stat.label" :value="stat.value" :hint="stat.hint" :icon="stat.icon" :color="stat.color" compact />
      </div>
    </div>

    <SectionDivider label="Daftar Stok" subtitle="penyesuaian & mutasi" icon="mdi-package-variant-closed" />

    <!-- Stock controls -->
    <div class="section-head mb-4">
      <v-text-field
        v-model="search"
        prepend-inner-icon="mdi-magnify"
        label="Cari barang..."
        density="compact"
        hide-details
        clearable
        class="search-field"
      />
      <SortControl v-model="stockSort" :options="stockSortOptions" />
    </div>

    <!-- Stock list -->
    <div v-if="filteredItems.length" class="stock-list">
      <div v-for="item in filteredItems" :key="item.id" class="stock-row pa-3 pa-sm-4">
        <v-avatar color="primary" variant="tonal" size="42" class="flex-shrink-0">
          <v-icon icon="mdi-package-variant-closed" size="21" />
        </v-avatar>

        <div class="flex-grow-1 min-width-0">
          <div class="d-flex align-center ga-2 flex-wrap">
            <span class="text-body-2 font-weight-bold">{{ item.name }}</span>
            <StatusChip :stock="Number(item.stock) || 0" :limit="lowLimit" />
          </div>
          <div class="text-caption text-medium-emphasis">
            {{ categoryName(item.categoryId) || 'Tanpa kategori' }} · {{ formatRupiah(item.price) }}
          </div>
          <v-progress-linear
            :model-value="Math.min(100, (item.stock / stockScale) * 100)"
            :color="item.stock <= 0 ? 'error' : item.stock <= lowLimit ? 'warning' : 'primary'"
            height="5"
            rounded
            class="mt-2 stock-bar"
          />
        </div>

        <div class="stock-qty text-center flex-shrink-0">
          <div class="text-subtitle-1 font-weight-bold text-app">{{ formatNumber(item.stock) }}</div>
          <div class="text-caption text-medium-emphasis">unit</div>
        </div>

        <div class="stock-actions flex-shrink-0">
          <v-btn size="small" color="success" variant="tonal" class="text-none" prepend-icon="mdi-plus" @click="openMovement(item, 'in')">
            Masuk
          </v-btn>
          <v-btn size="small" color="warning" variant="tonal" class="text-none" prepend-icon="mdi-minus" @click="openMovement(item, 'out')" :disabled="item.stock <= 0">
            Keluar
          </v-btn>
        </div>
      </div>
    </div>
    <EmptyState v-else icon="mdi-package-variant" title="Tidak ada barang" subtitle="Tambahkan barang di halaman Stok Barang untuk mulai mencatat stok gudang.">
      <v-btn to="/items" color="var(--app-accent)" size="small" class="text-none mt-4">Ke Stok Barang</v-btn>
    </EmptyState>

    <SectionDivider label="Riwayat Mutasi Stok" subtitle="barang masuk, keluar & penjualan" icon="mdi-swap-horizontal" />

    <!-- Movement filters -->
    <div class="d-flex flex-wrap ga-2 mb-4">
      <v-chip
        v-for="filter in movementFilters"
        :key="filter.value"
        :color="movementFilter === filter.value ? 'var(--app-accent)' : undefined"
        :variant="movementFilter === filter.value ? 'flat' : 'outlined'"
        size="small"
        class="text-none"
        @click="movementFilter = filter.value"
      >
        {{ filter.label }}
      </v-chip>
      <v-spacer />
      <SortControl v-model="movementSort" :options="movementSortOptions" />
    </div>

    <!-- Movement list -->
    <div v-if="filteredMovements.length" class="movement-list">
      <div v-for="movement in filteredMovements" :key="movement.id" class="movement-row d-flex align-center ga-3 pa-3">
        <v-avatar :color="movementColor(movement.type)" variant="tonal" size="36" class="flex-shrink-0">
          <v-icon :icon="movementIcon(movement.type)" size="18" />
        </v-avatar>
        <div class="flex-grow-1 min-width-0">
          <div class="text-body-2 font-weight-medium text-truncate">{{ movement.itemName }}</div>
          <div class="text-caption text-medium-emphasis text-truncate">
            {{ movement.note }} · {{ formatDate(movement.date) }}
          </div>
        </div>
        <div class="text-caption font-weight-bold flex-shrink-0" :style="{ color: movementColor(movement.type) }">
          {{ movement.type === 'in' ? '+' : '−' }}{{ formatNumber(movement.qty) }}
        </div>
        <div class="text-caption text-medium-emphasis flex-shrink-0 movement-balance">
          Sisa {{ formatNumber(movement.stockAfter) }}
        </div>
      </div>
    </div>
    <EmptyState v-else icon="mdi-history" title="Belum ada mutasi" subtitle="Stok masuk/keluar dan penjualan akan tercatat otomatis di sini." />

    <!-- Movement dialog -->
    <BaseDialog v-model="dialog" :title="`Catat Stok ${form.type === 'in' ? 'Masuk' : 'Keluar'}`" max-width="480" persistent>
      <div class="text-body-2 font-weight-medium mb-3">{{ form.itemName }}</div>

      <v-btn-toggle v-model="form.type" mandatory color="primary" variant="outlined" density="compact" class="mb-4 w-100">
        <v-btn value="in" class="flex-grow-1 text-none">Stok Masuk</v-btn>
        <v-btn value="out" class="flex-grow-1 text-none">Stok Keluar</v-btn>
      </v-btn-toggle>

      <v-row no-gutters class="g-3">
        <v-col cols="12" sm="5">
          <v-text-field v-model="form.qty" label="Jumlah" type="number" min="1" />
        </v-col>
        <v-col cols="12" sm="7">
          <v-text-field v-model="form.note" label="Catatan (opsional)" placeholder="Contoh: Restock supplier" />
        </v-col>
      </v-row>

      <v-alert type="info" variant="tonal" density="compact" class="mt-2 text-caption">
        Stok saat ini <strong>{{ formatNumber(currentStock) }}</strong> unit → setelah mutasi
        <strong>{{ formatNumber(projectedStock) }}</strong> unit.
      </v-alert>
      <div v-if="formError" class="text-caption text-error mt-2">{{ formError }}</div>
      <template #actions>
        <v-spacer />
        <v-btn variant="text" class="text-none" @click="dialog = false">Batal</v-btn>
        <v-btn color="var(--app-accent)" class="text-none font-weight-bold" :disabled="qtyNumber <= 0" @click="saveMovement">
          Simpan Mutasi
        </v-btn>
      </template>
    </BaseDialog>

    <v-snackbar v-model="snack" location="bottom" :timeout="2200" color="success" class="text-none">
      {{ snackText }}
    </v-snackbar>
  </PageShell>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useStore } from 'vuex'
import AppAlert from '../components/AppAlert.vue'
import BaseDialog from '../components/BaseDialog.vue'
import EmptyState from '../components/EmptyState.vue'
import PageShell from '../components/PageShell.vue'
import SectionDivider from '../components/SectionDivider.vue'
import SortControl from '../components/SortControl.vue'
import StatCard from '../components/StatCard.vue'
import StatusChip from '../components/StatusChip.vue'
import { formatRupiah, formatNumber, formatDate, LOW_STOCK_LIMIT } from '../store'

const store = useStore()
const lowLimit = LOW_STOCK_LIMIT
const items = computed(() => store.state.items)
const movements = computed(() => store.getters.sortedMovements)
const lowStockCount = computed(() => store.getters.lowStockItems.length)
const outOfStockCount = computed(() => store.getters.outOfStockItems.length)

const stats = computed(() => [
  { label: 'Total Unit Stok', value: formatNumber(store.getters.totalStockQty), hint: 'Seluruh barang di gudang', icon: 'mdi-package-variant-closed', color: 'primary' },
  { label: 'Nilai Inventaris', value: formatRupiah(store.getters.totalStockValue), hint: 'Estimasi nilai persediaan', icon: 'mdi-cash', color: 'success' },
  { label: 'Stok Menipis', value: String(store.getters.lowStockItems.length), hint: `≤ ${lowLimit} unit tersisa`, icon: 'mdi-alert-outline', color: 'warning' },
  { label: 'Stok Habis', value: String(store.getters.outOfStockItems.length), hint: 'Perlu segera di-restock', icon: 'mdi-close-circle-outline', color: 'error' }
])

function categoryName (id) {
  return store.state.categories.find((c) => c.id === id)?.name || ''
}

// Stock list
const search = ref('')
const stockSortOptions = [
  { value: 'name-asc', label: 'Nama A–Z', icon: 'mdi-sort-alphabetical-ascending' },
  { value: 'name-desc', label: 'Nama Z–A', icon: 'mdi-sort-alphabetical-descending' },
  { value: 'stock-asc', label: 'Stok Terendah', icon: 'mdi-sort-numeric-ascending' },
  { value: 'stock-desc', label: 'Stok Tertinggi', icon: 'mdi-sort-numeric-descending' },
  { value: 'price-desc', label: 'Harga Tertinggi', icon: 'mdi-sort-numeric-descending' }
]
const stockSort = ref('stock-asc')
const stockScale = computed(() => Math.max(20, ...items.value.map((i) => Number(i.stock) || 0)))

const filteredItems = computed(() => {
  const query = search.value?.trim().toLowerCase() || ''
  let list = items.value.filter((i) => i.name.toLowerCase().includes(query))
  list = [...list]
  switch (stockSort.value) {
    case 'name-desc': return list.sort((a, b) => a.name.localeCompare(b.name) * -1)
    case 'stock-desc': return list.sort((a, b) => b.stock - a.stock)
    case 'price-desc': return list.sort((a, b) => b.price - a.price)
    case 'stock-asc': return list.sort((a, b) => a.stock - b.stock)
    default: return list.sort((a, b) => a.name.localeCompare(b.name))
  }
})

// Movements
const movementFilters = [
  { value: 'all', label: 'Semua' },
  { value: 'in', label: 'Masuk' },
  { value: 'out', label: 'Keluar' },
  { value: 'sale', label: 'Penjualan' }
]
const movementFilter = ref('all')
const movementSortOptions = [
  { value: 'date-desc', label: 'Terbaru', icon: 'mdi-clock-outline' },
  { value: 'date-asc', label: 'Terlama', icon: 'mdi-history' }
]
const movementSort = ref('date-desc')

const filteredMovements = computed(() => {
  let list = movements.value
  if (movementFilter.value !== 'all') list = list.filter((m) => m.type === movementFilter.value)
  return movementSort.value === 'date-asc' ? [...list].reverse() : list
})

function movementIcon (type) {
  return type === 'in' ? 'mdi-arrow-down-bold' : type === 'sale' ? 'mdi-cart-arrow-right' : 'mdi-arrow-up-bold'
}
function movementColor (type) {
  return type === 'in' ? 'success' : type === 'sale' ? 'var(--app-accent)' : 'warning'
}

// Movement dialog
const dialog = ref(false)
const form = reactive({ itemId: null, itemName: '', type: 'in', qty: 1, note: '' })
const formError = ref('')
const qtyNumber = computed(() => Number(form.qty) || 0)
const currentStock = computed(() => store.getters.stockOf(form.itemId))
const projectedStock = computed(() =>
  form.type === 'in' ? currentStock.value + qtyNumber.value : Math.max(0, currentStock.value - qtyNumber.value)
)

function openMovement (item, type) {
  form.itemId = item.id
  form.itemName = item.name
  form.type = type
  form.qty = 1
  form.note = ''
  formError.value = ''
  dialog.value = true
}
function saveMovement () {
  if (qtyNumber.value <= 0) return
  if (form.type === 'out' && qtyNumber.value > currentStock.value) {
    formError.value = `Jumlah melebihi stok tersedia (${currentStock.value} unit).`
    return
  }
  store.commit('ADJUST_STOCK', {
    itemId: form.itemId,
    qty: qtyNumber.value,
    type: form.type,
    note: form.note.trim() || (form.type === 'in' ? 'Stok masuk' : 'Stok keluar')
  })
  dialog.value = false
  notify('Mutasi stok berhasil dicatat')
}

const snack = ref(false)
const snackText = ref('')
function notify (text) {
  snackText.value = text
  snack.value = true
}
</script>

<style scoped>
.inventory-hero {
  position: relative;
  overflow: hidden;
  border-radius: 18px;
  background: linear-gradient(120deg, #1f2033 0%, #2b2c4a 58%, var(--app-accent) 160%);
  color: #fff;
}

.hero-content {
  position: relative;
  z-index: 1;
  max-width: 640px;
}

.hero-overline {
  color: rgba(255, 255, 255, 0.72);
  letter-spacing: 0.12em;
}

.hero-subtitle {
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.6;
}

.hero-icon {
  position: absolute;
  right: 18px;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255, 255, 255, 0.09);
  pointer-events: none;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}

.stat-card {
  border-color: var(--app-border) !important;
  background: var(--app-surface-soft);
}

.section-head {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.search-field {
  max-width: 320px;
  flex: 1 1 220px;
}

.stock-list,
.movement-list {
  border: 1px solid var(--app-border);
  border-radius: 14px;
  overflow: hidden;
  background: var(--app-surface);
}

.stock-row,
.movement-row {
  display: flex;
  align-items: center;
  gap: 12px;
  transition: background 0.15s ease;
}

.stock-row + .stock-row,
.movement-row + .movement-row {
  border-top: 1px solid var(--app-border);
}

.stock-row:hover,
.movement-row:hover {
  background: var(--app-hover);
}

.stock-actions {
  display: flex;
  gap: 6px;
}

.stock-qty {
  min-width: 58px;
}

.stock-bar {
  max-width: 240px;
}

.min-width-0 {
  min-width: 0;
}

.movement-balance {
  min-width: 78px;
  text-align: right;
}

@media (max-width: 599px) {
  .stock-row {
    flex-wrap: wrap;
  }

  .stock-qty {
    margin-left: 54px;
    text-align: left;
  }

  .stock-actions {
    margin-left: auto;
  }

  .movement-balance {
    display: none;
  }
}
</style>
