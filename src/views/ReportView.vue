<template>
  <PageShell bottom-pad>
    <SectionHeader title="Laporan Laba / Rugi" subtitle="Ringkasan keuangan dari seluruh transaksi kasir">
      <template #actions>
        <v-btn color="var(--app-accent)" size="small" prepend-icon="mdi-cash-plus" class="text-none" @click="openCapital">
          Atur Modal Awal
        </v-btn>
        <v-btn color="success" variant="tonal" size="small" prepend-icon="mdi-file-excel-outline" class="text-none" @click="exportReport">
          Ekspor
        </v-btn>
      </template>
    </SectionHeader>

    <AppAlert
      v-if="missingCostCount"
      type="warning"
      title="Harga modal belum diisi"
      :text="`${missingCostCount} barang belum memiliki harga modal. Isi harga modal agar perhitungan laba/rugi akurat.`"
    >
      <v-btn to="/items" size="small" color="warning" variant="tonal" class="text-none mt-3">Lengkapi Harga Modal</v-btn>
    </AppAlert>

    <!-- Finance summary -->
    <div class="summary-grid mb-1">
      <div v-for="card in financeCards" :key="card.label" class="anim-rise" :style="{ animationDelay: card.delay }">
        <StatCard v-bind="card" compact />
      </div>
    </div>

    <SectionDivider label="Log Transaksi" subtitle="rincian laba per transaksi" icon="mdi-receipt-text-outline" />

    <div v-if="history.length" class="log-list">
      <div v-for="trx in history" :key="trx.id" class="log-row pa-3 pa-sm-4">
        <v-avatar color="primary" variant="tonal" size="38" class="flex-shrink-0">
          <v-icon icon="mdi-receipt-text-outline" size="19" />
        </v-avatar>
        <div class="flex-grow-1 min-width-0">
          <div class="text-body-2 font-weight-bold">{{ formatDate(trx.date) }}</div>
          <div class="text-caption text-medium-emphasis">
            {{ trx.items.length }} item · {{ trx.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }} · Modal {{ formatRupiah(trx.cogs || 0) }}
          </div>
        </div>
        <div class="text-right sales-cell flex-shrink-0">
          <div class="text-caption text-medium-emphasis">Penjualan</div>
          <div class="text-body-2 font-weight-bold">{{ formatRupiah(trx.total) }}</div>
        </div>
        <div class="text-right profit-cell flex-shrink-0">
          <div class="text-caption text-medium-emphasis">Laba / Rugi</div>
          <div class="text-body-2 font-weight-bold" :class="(trx.profit ?? trx.total) >= 0 ? 'text-success' : 'text-error'">
            {{ formatRupiah(trx.profit ?? trx.total) }}
          </div>
        </div>
        <v-btn icon="mdi-printer" size="small" variant="text" color="var(--app-accent)" title="Cetak struk" @click="openReceipt(trx)" />
      </div>
    </div>
    <EmptyState v-else icon="mdi-receipt-text-outline" title="Belum ada transaksi" subtitle="Laba/rugi akan dihitung otomatis setelah transaksi pertama.">
      <v-btn to="/order" color="var(--app-accent)" size="small" class="text-none mt-4">Buat Pesanan</v-btn>
    </EmptyState>

    <SectionDivider label="Rincian per Barang" subtitle="penjualan, modal, dan laba" icon="mdi-chart-bar" />

    <div v-if="profitByItem.length" class="log-list">
      <div v-for="row in profitByItem" :key="row.name" class="log-row pa-3 pa-sm-4">
        <v-avatar color="success" variant="tonal" size="38" class="flex-shrink-0">
          <v-icon icon="mdi-package-variant-closed" size="19" />
        </v-avatar>
        <div class="flex-grow-1 min-width-0">
          <div class="text-body-2 font-weight-bold text-truncate">{{ row.name }}</div>
          <div class="text-caption text-medium-emphasis">{{ row.qty }} terjual · Modal {{ formatRupiah(row.cogs) }}</div>
        </div>
        <div class="text-right sales-cell flex-shrink-0">
          <div class="text-caption text-medium-emphasis">Penjualan</div>
          <div class="text-body-2 font-weight-bold">{{ formatRupiah(row.revenue) }}</div>
        </div>
        <div class="text-right profit-cell flex-shrink-0">
          <div class="text-caption text-medium-emphasis">Laba</div>
          <div class="text-body-2 font-weight-bold" :class="row.profit >= 0 ? 'text-success' : 'text-error'">
            {{ formatRupiah(row.profit) }}
          </div>
        </div>
      </div>
    </div>
    <EmptyState v-else icon="mdi-chart-bar" title="Belum ada rincian" subtitle="Data per barang akan muncul setelah ada penjualan." />

    <!-- Modal awal dialog -->
    <BaseDialog v-model="capitalDialog" title="Atur Modal Awal" max-width="440">
      <v-text-field v-model="capitalForm" label="Modal Awal" type="number" min="0" prefix="Rp" />
      <div class="text-caption text-medium-emphasis">
        Modal awal adalah dana yang diset pemilik usaha di awal. Saldo akhir dihitung dari modal awal ditambah laba/rugi.
      </div>
      <template #actions>
        <v-spacer />
        <v-btn variant="text" class="text-none" @click="capitalDialog = false">Batal</v-btn>
        <v-btn color="var(--app-accent)" class="text-none font-weight-bold" @click="saveCapital">Simpan</v-btn>
      </template>
    </BaseDialog>

    <ReceiptDialog v-model="receiptDialog" :transaction="selectedTransaction" />

    <v-snackbar v-model="snack" location="bottom" :timeout="2200" color="success" class="text-none">
      {{ snackText }}
    </v-snackbar>
  </PageShell>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useStore } from 'vuex'
import { formatRupiah, formatDate } from '../store'
import AppAlert from '../components/AppAlert.vue'
import BaseDialog from '../components/BaseDialog.vue'
import EmptyState from '../components/EmptyState.vue'
import PageShell from '../components/PageShell.vue'
import ReceiptDialog from '../components/ReceiptDialog.vue'
import SectionDivider from '../components/SectionDivider.vue'
import SectionHeader from '../components/SectionHeader.vue'
import StatCard from '../components/StatCard.vue'

const store = useStore()
const history = computed(() => store.getters.sortedHistory)
const profitByItem = computed(() => store.getters.profitByItem)
const missingCostCount = computed(() => store.getters.missingCostCount)

const financeCards = computed(() => [
  { label: 'Modal Awal', value: formatRupiah(store.state.capital), hint: ' Dana awal usaha', icon: 'mdi-wallet-outline', color: 'primary', delay: '0ms' },
  { label: 'Total Penjualan', value: formatRupiah(store.getters.totalRevenue), hint: 'Seluruh transaksi', icon: 'mdi-cart-outline', color: 'success', delay: '60ms' },
  { label: 'Total Modal (HPP)', value: formatRupiah(store.getters.totalCogs), hint: 'Modal barang terjual', icon: 'mdi-package-variant-closed', color: 'warning', delay: '120ms' },
  { label: 'Laba / Rugi', value: formatRupiah(store.getters.grossProfit), hint: 'Penjualan − Modal', icon: 'mdi-chart-line', color: store.getters.grossProfit >= 0 ? 'success' : 'error', delay: '180ms' },
  { label: 'Saldo Akhir', value: formatRupiah(store.getters.endingBalance), hint: 'Modal + laba/rugi', icon: 'mdi-bank-outline', color: 'info', delay: '240ms' }
])

// Modal awal
const capitalDialog = ref(false)
const capitalForm = ref(store.state.capital)
function openCapital () {
  capitalForm.value = store.state.capital
  capitalDialog.value = true
}
function saveCapital () {
  store.commit('SET_CAPITAL', capitalForm.value)
  capitalDialog.value = false
  notify('Modal awal tersimpan')
}

// Struk
const receiptDialog = ref(false)
const selectedTransaction = ref(null)
function openReceipt (trx) {
  selectedTransaction.value = trx
  receiptDialog.value = true
}

// Ekspor laporan
function exportReport () {
  if (!history.value.length) {
    notify('Belum ada transaksi untuk diekspor', 'error')
    return
  }
  const rows = [['Tanggal', 'Item', 'Qty', 'Harga', 'Modal/Unit', 'Penjualan', 'Modal', 'Laba/Rugi', 'Total Transaksi']]
  history.value.forEach((trx) => {
    trx.items.forEach((line) => {
      rows.push([
        new Date(trx.date).toLocaleString('id-ID'),
        line.name,
        line.qty,
        line.price,
        line.cost || 0,
        (line.price || 0) * (line.qty || 0),
        (line.cost || 0) * (line.qty || 0),
        ((line.price || 0) - (line.cost || 0)) * (line.qty || 0),
        trx.total
      ])
    })
  })
  const csv = '\uFEFF' + rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'cashy-laporan-laba-rugi.csv'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  notify('Laporan diekspor')
}

const snack = ref(false)
const snackText = ref('')
const snackColor = ref('success')
function notify (text, color = 'success') {
  snackText.value = text
  snackColor.value = color
  snack.value = true
}
</script>

<style scoped>
.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}

.log-list {
  border: 1px solid var(--app-border);
  border-radius: 14px;
  overflow: hidden;
  background: var(--app-surface);
}

.log-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.log-row + .log-row {
  border-top: 1px solid var(--app-border);
}

.log-row:hover {
  background: var(--app-hover);
}

.min-width-0 {
  min-width: 0;
}

@media (max-width: 700px) {
  .sales-cell {
    display: none;
  }

  .profit-cell {
    min-width: 80px;
  }
}
</style>
