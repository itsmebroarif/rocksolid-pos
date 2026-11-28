<template>
  <PageShell :bottom-pad="mobile">
    <SectionHeader title="Pesanan" subtitle="Pilih produk, lalu bayar dengan tunai atau QRIS" />

    <!-- Alert -->
    <AppAlert
      v-if="outOfStockCount"
      type="warning"
      :title="`${outOfStockCount} barang sedang stok habis`"
      text="Barang tersebut belum bisa di-checkout. Tambahkan stok melalui modul Gudang."
    >
      <v-btn to="/inventory" size="small" color="warning" variant="tonal" class="text-none mt-3">Buka Gudang</v-btn>
    </AppAlert>

    <!-- Jenis filter -->
    <section>
      <SectionHeader title="Jenis" subtitle="Filter produk berdasarkan jenis" />
      <div class="filter-panel pa-3 d-flex flex-wrap ga-2">
        <v-btn
          size="small"
          color="#2fb67a"
          class="text-none"
          :variant="activeCategory === null ? 'flat' : 'outlined'"
          prepend-icon="mdi-view-grid-outline"
          @click="activeCategory = null"
        >
          Semua Jenis
        </v-btn>
        <v-btn
          v-for="category in categories"
          :key="category.id"
          size="small"
          class="text-none"
          :color="activeCategory === category.id ? 'var(--app-accent)' : undefined"
          :variant="activeCategory === category.id ? 'flat' : 'outlined'"
          @click="activeCategory = category.id"
        >
          {{ category.name }}
        </v-btn>
      </div>
    </section>

    <!-- Items + cart -->
    <section class="page-section">
      <SectionHeader title="Produk" subtitle="Ketuk produk atau tombol Tambah untuk memasukkan ke order">
        <template #actions>
          <SortControl :model-value="orderSort" :options="itemSortOptions" @update:model-value="setOrderSort" />
        </template>
      </SectionHeader>

      <v-row class="g-4">
        <v-col cols="12" md="8">
          <div v-if="filteredItems.length" class="order-item-grid">
            <v-card
              v-for="item in filteredItems"
              :key="item.id"
              class="order-item pa-4 anim-rise"
              variant="outlined"
              role="button"
              tabindex="0"
              @click="add(item)"
              @keyup.enter="add(item)"
            >
              <v-avatar color="primary" variant="tonal" size="40" class="flex-shrink-0">
                <v-icon icon="mdi-package-variant-closed" size="21" />
              </v-avatar>
              <div class="text-body-2 font-weight-bold mt-3 text-truncate">{{ item.name }}</div>
              <div class="text-caption text-medium-emphasis text-truncate">
                {{ categoryName(item.categoryId) || 'Tanpa jenis' }}
              </div>
              <div class="d-flex justify-space-between align-center mt-3 ga-2">
                <span class="text-subtitle-2 font-weight-bold" style="color: var(--app-accent)">
                  {{ formatRupiah(item.price) }}
                </span>
                <v-btn size="small" color="var(--app-accent)" variant="tonal" class="text-none flex-shrink-0" prepend-icon="mdi-plus" @click.stop="add(item)">
                  Tambah
                </v-btn>
              </div>
              <div class="d-flex align-center ga-2 mt-2">
                <span class="text-caption text-medium-emphasis">Stok: {{ item.stock }}</span>
                <StatusChip :stock="Number(item.stock) || 0" :limit="lowLimit" />
              </div>
            </v-card>
          </div>
          <EmptyState
            v-else
            icon="mdi-package-variant"
            title="No Item"
            subtitle="Tambahkan barang di halaman Stok Barang terlebih dahulu."
          >
            <v-btn to="/items" color="var(--app-accent)" size="small" class="text-none mt-4">Ke Stok Barang</v-btn>
          </EmptyState>
        </v-col>

        <v-col v-if="!mobile" cols="12" md="4">
          <v-card class="cart-card pa-5 sticky-cart" variant="outlined">
            <CartPanel @checked-out="onCheckedOut" />
          </v-card>
        </v-col>
      </v-row>
    </section>
  </PageShell>

  <!-- Mobile sticky summary -->
  <div v-if="mobile && cartCount" class="mobile-cart-bar">
    <div class="flex-grow-1 min-width-0">
      <div class="text-caption text-medium-emphasis">{{ cartCount }} item dipilih</div>
      <div class="text-subtitle-2 font-weight-bold text-truncate">{{ formatRupiah(cartTotal) }}</div>
    </div>
    <v-btn color="var(--app-accent)" class="text-none font-weight-bold flex-shrink-0" prepend-icon="mdi-cart" @click="cartSheet = true">
      Keranjang
    </v-btn>
  </div>

  <!-- Mobile cart bottom sheet -->
  <v-bottom-sheet v-if="mobile" v-model="cartSheet" inset>
    <v-card rounded="t-xl" class="pa-5 pb-8">
      <div class="sheet-handle mx-auto mb-4" />
      <CartPanel @checked-out="onCheckedOut" />
    </v-card>
  </v-bottom-sheet>

  <v-snackbar v-model="snack" location="top" :timeout="4000" color="success" class="text-none">
    Transaksi berhasil disimpan ke histori
    <template #actions>
      <v-btn variant="text" color="white" class="text-none font-weight-bold" @click="openLastReceipt">Cetak Struk</v-btn>
    </template>
  </v-snackbar>

  <ReceiptDialog v-model="receiptDialog" :transaction="lastTransaction" />
</template>

<script setup>
import { computed, ref } from 'vue'
import { useStore } from 'vuex'
import { useDisplay } from 'vuetify'
import AppAlert from '../components/AppAlert.vue'
import CartPanel from '../components/CartPanel.vue'
import EmptyState from '../components/EmptyState.vue'
import PageShell from '../components/PageShell.vue'
import ReceiptDialog from '../components/ReceiptDialog.vue'
import SectionHeader from '../components/SectionHeader.vue'
import SortControl from '../components/SortControl.vue'
import StatusChip from '../components/StatusChip.vue'
import { formatRupiah, LOW_STOCK_LIMIT } from '../store'

const store = useStore()
const { mobile } = useDisplay()
const lowLimit = LOW_STOCK_LIMIT

const categories = computed(() => store.state.categories)
const cartCount = computed(() => store.getters.cartCount)
const cartTotal = computed(() => store.getters.cartTotal)
const outOfStockCount = computed(() => store.getters.outOfStockItems.length)
const activeCategory = ref(null)

const itemSortOptions = [
  { value: 'name-asc', label: 'Nama A–Z', icon: 'mdi-sort-alphabetical-ascending' },
  { value: 'name-desc', label: 'Nama Z–A', icon: 'mdi-sort-alphabetical-descending' },
  { value: 'price-asc', label: 'Harga Terendah', icon: 'mdi-sort-numeric-ascending' },
  { value: 'price-desc', label: 'Harga Tertinggi', icon: 'mdi-sort-numeric-descending' }
]
const orderSort = computed(() => store.state.sort.order)
function setOrderSort (value) {
  store.commit('SET_SORT', { key: 'order', value })
}

const filteredItems = computed(() => {
  let list = store.state.items
  if (activeCategory.value !== null) {
    list = list.filter((i) => i.categoryId === activeCategory.value)
  }
  list = [...list]
  switch (orderSort.value) {
    case 'name-desc': return list.sort((a, b) => a.name.localeCompare(b.name) * -1)
    case 'price-asc': return list.sort((a, b) => a.price - b.price)
    case 'price-desc': return list.sort((a, b) => b.price - a.price)
    default: return list.sort((a, b) => a.name.localeCompare(b.name))
  }
})

function categoryName (id) {
  return categories.value.find((c) => c.id === id)?.name || ''
}
function add (item) {
  store.commit('ADD_TO_CART', item.id)
}

const cartSheet = ref(false)
const snack = ref(false)
const receiptDialog = ref(false)
const lastTransactionId = ref(null)
const lastTransaction = computed(() => store.state.history.find((h) => h.id === lastTransactionId.value) || null)

function onCheckedOut (id) {
  cartSheet.value = false
  lastTransactionId.value = id
  snack.value = true
}
function openLastReceipt () {
  snack.value = false
  receiptDialog.value = true
}
</script>

<style scoped>
.filter-panel {
  border: 1px solid var(--app-border);
  border-radius: 12px;
  background: var(--app-surface-soft);
}

.order-item-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
  gap: 12px;
}

.order-item {
  border-color: var(--app-border) !important;
  cursor: pointer;
  transition: box-shadow 0.15s ease, transform 0.15s ease, border-color 0.15s ease;
}

.order-item:hover {
  border-color: var(--app-accent) !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}

.sticky-cart {
  position: sticky;
  top: 76px;
}

.cart-card {
  border-color: var(--app-border) !important;
  background: var(--app-surface-soft);
}

.mobile-page {
  padding-bottom: 92px !important;
}

.mobile-cart-bar {
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: calc(66px + env(safe-area-inset-bottom) + 10px);
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: #1f2033;
  border-radius: 14px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
  color: #fff;
}

.mobile-cart-bar :deep(.v-btn) {
  color: #fff;
}

.min-width-0 {
  min-width: 0;
}

.sheet-handle {
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: var(--app-border);
}
</style>
