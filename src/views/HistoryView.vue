<template>
  <PageShell bottom-pad>
    <section>
      <SectionHeader title="History">
        <template #actions>
          <SortControl :model-value="historySort" :options="historySortOptions" @update:model-value="setHistorySort" />
          <v-btn to="/order" color="var(--app-accent)" size="small" prepend-icon="mdi-plus" class="text-none">
            Add Order
          </v-btn>
        </template>
      </SectionHeader>

      <div v-if="records.length" class="history-list">
        <v-card v-for="record in records" :key="record.id" variant="outlined" class="history-card mb-3 overflow-hidden anim-rise">
          <div class="history-head pa-4" role="button" tabindex="0" @click="toggle(record.id)" @keyup.enter="toggle(record.id)">
            <div class="d-flex align-start ga-2">
              <v-avatar color="success" variant="tonal" size="38" class="flex-shrink-0">
                <v-icon icon="mdi-receipt-text-outline" size="20" />
              </v-avatar>
              <div class="flex-grow-1 min-width-0">
                <div class="text-body-2 font-weight-bold">{{ formatDate(record.date) }}</div>
                <div class="text-caption text-medium-emphasis">
                  {{ record.items.length }} item · {{ record.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }} · {{ formatRupiah(record.cash) }}
                </div>
              </div>
              <v-btn icon="mdi-printer" size="small" variant="text" color="var(--app-accent)" title="Cetak struk" @click.stop="openReceipt(record)" />
              <v-btn icon="mdi-delete-outline" size="small" variant="text" density="comfortable" color="error" @click.stop="confirmDelete(record)" />
            </div>
            <div class="d-flex justify-space-between align-center mt-2 pl-12">
              <span class="text-caption text-medium-emphasis">Total</span>
              <div class="d-flex align-center ga-2">
                <span class="text-subtitle-2 font-weight-bold" style="color: var(--app-accent)">
                  {{ formatRupiah(record.total) }}
                </span>
                <v-icon :icon="expanded === record.id ? 'mdi-chevron-up' : 'mdi-chevron-down'" size="20" color="medium-emphasis" />
              </div>
            </div>
          </div>

          <v-expand-transition>
            <div v-if="expanded === record.id" class="px-4 pb-4">
              <v-divider class="mb-3" />
              <div v-for="(line, index) in record.items" :key="index" class="d-flex justify-space-between text-body-2 py-1 ga-3">
                <span class="text-truncate">{{ line.qty }}× {{ line.name }}</span>
                <span class="flex-shrink-0">{{ formatRupiah(line.price * line.qty) }}</span>
              </div>
              <v-divider class="my-2" />
              <div class="d-flex justify-space-between text-caption text-medium-emphasis">
                <span>Change</span>
                <span>{{ formatRupiah(record.change) }}</span>
              </div>
              <div class="d-flex justify-space-between text-caption mt-1">
                <span class="text-medium-emphasis">Metode pembayaran</span>
                <span class="font-weight-medium">{{ record.paymentMethod === 'qris' ? 'QRIS' : 'Tunai / Cash' }}</span>
              </div>
              <div v-if="record.profit !== undefined" class="d-flex justify-space-between text-caption mt-1">
                <span class="text-medium-emphasis">Laba / Rugi</span>
                <span :class="record.profit >= 0 ? 'text-success' : 'text-error'" class="font-weight-bold">
                  {{ formatRupiah(record.profit) }}
                </span>
              </div>
            </div>
          </v-expand-transition>
        </v-card>
      </div>

      <EmptyState v-else icon="mdi-history" title="No History" subtitle="Transaksi yang sudah di-checkout akan muncul di sini.">
        <v-btn to="/order" color="var(--app-accent)" size="small" class="text-none mt-4">Buat Pesanan</v-btn>
      </EmptyState>
    </section>

    <ConfirmDialog
      v-model="deleteDialog"
      title="Hapus histori?"
      :text="`Transaksi pada ${deleteTarget ? formatDate(deleteTarget.date) : ''} akan dihapus permanen.`"
      @confirm="doDelete"
    />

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
import ConfirmDialog from '../components/ConfirmDialog.vue'
import EmptyState from '../components/EmptyState.vue'
import PageShell from '../components/PageShell.vue'
import ReceiptDialog from '../components/ReceiptDialog.vue'
import SectionHeader from '../components/SectionHeader.vue'
import SortControl from '../components/SortControl.vue'

const store = useStore()
const records = computed(() => store.getters.sortedHistory)

const historySortOptions = [
  { value: 'date-desc', label: 'Terbaru', icon: 'mdi-clock-outline' },
  { value: 'date-asc', label: 'Terlama', icon: 'mdi-history' },
  { value: 'total-desc', label: 'Total Tertinggi', icon: 'mdi-sort-numeric-descending' },
  { value: 'total-asc', label: 'Total Terendah', icon: 'mdi-sort-numeric-ascending' }
]
const historySort = computed(() => store.state.sort.history)
function setHistorySort (value) {
  store.commit('SET_SORT', { key: 'history', value })
}

const expanded = ref(null)
function toggle (id) {
  expanded.value = expanded.value === id ? null : id
}

const deleteDialog = ref(false)
const deleteTarget = ref(null)
function confirmDelete (record) {
  deleteTarget.value = record
  deleteDialog.value = true
}
function doDelete () {
  if (deleteTarget.value) {
    store.commit('DELETE_HISTORY', deleteTarget.value.id)
    notify('Histori dihapus')
  }
}

const receiptDialog = ref(false)
const selectedTransaction = ref(null)
function openReceipt (record) {
  selectedTransaction.value = record
  receiptDialog.value = true
}

const snack = ref(false)
const snackText = ref('')
function notify (text) {
  snackText.value = text
  snack.value = true
}
</script>

<style scoped>
.history-card {
  border-color: var(--app-border) !important;
  transition: box-shadow 0.15s ease;
}

.history-card:hover {
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.06);
}

.history-head {
  cursor: pointer;
  transition: background 0.15s ease;
}

.history-head:hover {
  background: var(--app-hover);
}

.min-width-0 {
  min-width: 0;
}
</style>
