<template>
  <PageShell bottom-pad>
    <AppAlert
      type="info"
      title="Data tersimpan di perangkat ini"
      text="Unduh backup secara berkala. Tombol matahari/bulan di kanan atas digunakan untuk berpindah antara mode terang dan gelap."
    />

    <!-- Business metadata -->
    <section class="page-section">
      <SectionHeader title="Identitas Usaha" subtitle="Dicetak pada header dan footer struk">
        <template #actions>
          <v-btn size="small" variant="tonal" color="var(--app-accent)" class="text-none" prepend-icon="mdi-printer" @click="previewDialog = true">
            Contoh Struk
          </v-btn>
        </template>
      </SectionHeader>
      <v-card class="pa-4 pa-sm-5 meta-card anim-rise" variant="outlined">
        <v-row no-gutters class="g-3">
          <v-col cols="12" md="6">
            <v-text-field v-model="businessForm.name" label="Nama Usaha" placeholder="CASHY Point Of Sales" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="businessForm.phone" label="Telepon" placeholder="0812-0000-0000" />
          </v-col>
          <v-col cols="12">
            <v-text-field v-model="businessForm.address" label="Alamat" placeholder="Jl. Contoh No. 12, Kota Anda" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="businessForm.email" label="Email" placeholder="halo@usaha.com" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="businessForm.taxId" label="NPWP / No. Usaha" placeholder="Opsional" />
          </v-col>
          <v-col cols="12">
            <v-text-field v-model="businessForm.footer" label="Pesan Footer Struk" placeholder="Terima kasih telah berbelanja" />
          </v-col>
        </v-row>
        <div class="d-flex justify-end mt-2">
          <v-btn color="var(--app-accent)" class="text-none font-weight-bold" prepend-icon="mdi-content-save" @click="saveBusiness">
            Simpan Identitas
          </v-btn>
        </div>
      </v-card>
    </section>

    <!-- Categories & Items -->
    <section class="page-section">
      <h2 class="section-title mb-4">Categories &amp; Items</h2>
      <div class="d-flex flex-wrap ga-3">
        <v-btn color="success" class="settings-btn text-none font-weight-bold" prepend-icon="mdi-download" @click="downloadData">
          Download Data Transaksi
        </v-btn>
        <v-btn color="info" class="settings-btn text-none font-weight-bold" prepend-icon="mdi-undo" @click="triggerRestore">
          Kembalikan Data Yang Ada
        </v-btn>
        <v-btn color="error" variant="tonal" class="settings-btn text-none font-weight-bold" prepend-icon="mdi-delete-outline" @click="openConfirm('all')">
          Hapus Data
        </v-btn>
      </div>
      <input ref="fileInput" type="file" accept="application/json,.json" class="d-none" @change="restoreData" />
    </section>

    <!-- History -->
    <section class="page-section">
      <h2 class="section-title mb-4">History</h2>
      <div class="d-flex flex-wrap ga-3">
        <v-btn color="success" class="settings-btn text-none font-weight-bold" prepend-icon="mdi-file-excel-outline" @click="exportExcel">
          Export Menjadi Excel
        </v-btn>
        <v-btn color="error" variant="tonal" class="settings-btn text-none font-weight-bold" prepend-icon="mdi-delete-outline" @click="openConfirm('history')">
          Hapus Histori
        </v-btn>
      </div>
    </section>

    <!-- General -->
    <section class="page-section">
      <h2 class="section-title mb-4">General</h2>
      <div class="d-flex flex-wrap ga-3">
        <v-btn color="success" class="settings-btn text-none font-weight-bold" prepend-icon="mdi-whatsapp" href="https://wa.me/?text=Halo%20Cashy%2C%20saya%20butuh%20bantuan." target="_blank" rel="noopener">
          Contact Developer Via Whatsapp
        </v-btn>
        <v-btn color="var(--app-accent)" variant="tonal" class="settings-btn text-none font-weight-bold" prepend-icon="mdi-help-circle-outline" to="/tutorial">
          Buka Tutorial
        </v-btn>
      </div>
    </section>

    <!-- Theme -->
    <section class="page-section">
      <h2 class="section-title mb-3">Theme</h2>
      <div class="d-flex flex-wrap ga-3 align-center">
        <ThemeSwatches :model-value="themeColor" @update:model-value="setColor" />
        <span class="text-caption text-medium-emphasis">Warna aksen aplikasi</span>
      </div>
    </section>

    <ConfirmDialog
      v-model="confirmDialog"
      :title="confirmType === 'all' ? 'Hapus semua data?' : 'Hapus histori?'"
      :text="confirmType === 'all'
        ? 'Seluruh kategori, barang, keranjang, histori, dan mutasi stok akan dihapus permanen dari perangkat ini.'
        : 'Seluruh riwayat transaksi akan dihapus permanen. Data kategori dan barang tetap disimpan.'"
      @confirm="doConfirm"
    />

    <ReceiptDialog v-model="previewDialog" :transaction="previewTransaction" />

    <v-snackbar v-model="snack" location="bottom" :timeout="2600" :color="snackColor" class="text-none">
      {{ snackText }}
    </v-snackbar>
  </PageShell>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useStore } from 'vuex'
import AppAlert from '../components/AppAlert.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import PageShell from '../components/PageShell.vue'
import ReceiptDialog from '../components/ReceiptDialog.vue'
import SectionHeader from '../components/SectionHeader.vue'
import ThemeSwatches from '../components/ThemeSwatches.vue'

const store = useStore()
const themeColor = computed(() => store.state.themeColor)
function setColor (color) {
  store.commit('SET_THEME_COLOR', color)
}

// Business metadata
const businessForm = reactive({ ...store.state.business })
watch(() => store.state.business, (business) => Object.assign(businessForm, business), { deep: true })
function saveBusiness () {
  store.commit('SET_BUSINESS', { ...businessForm })
  notify('Identitas usaha tersimpan')
}

const previewDialog = ref(false)
const previewTransaction = computed(() => ({
  id: 'sample-0001',
  date: new Date().toISOString(),
  items: [{ name: 'Contoh Barang', price: 15000, cost: 10000, qty: 2 }],
  total: 30000,
  cogs: 20000,
  profit: 10000,
  cash: 50000,
  change: 20000,
  business: { ...businessForm }
}))

// Snackbar
const snack = ref(false)
const snackText = ref('')
const snackColor = ref('success')
function notify (text, color = 'success') {
  snackText.value = text
  snackColor.value = color
  snack.value = true
}

function download (filename, content, mime) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function downloadData () {
  const payload = {
    categories: store.state.categories,
    items: store.state.items,
    cart: store.state.cart,
    history: store.state.history,
    movements: store.state.movements,
    capital: store.state.capital,
    business: store.state.business,
    themeColor: store.state.themeColor,
    themeMode: store.state.themeMode,
    sort: store.state.sort,
    exportedAt: new Date().toISOString()
  }
  download('cashy-backup.json', JSON.stringify(payload, null, 2), 'application/json')
  store.commit('SET_BACKED_UP')
  notify('Data berhasil diunduh')
}

const fileInput = ref(null)
function triggerRestore () {
  fileInput.value?.click()
}
function restoreData (event) {
  const file = event.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result)
      if (!Array.isArray(data.categories) || !Array.isArray(data.items)) throw new Error('Format tidak dikenali')
      store.commit('REPLACE_STATE', data)
      notify('Data berhasil dikembalikan')
    } catch (e) {
      notify('File backup tidak valid', 'error')
    }
    event.target.value = ''
  }
  reader.readAsText(file)
}

function exportExcel () {
  const rows = [['Tanggal', 'Item', 'Qty', 'Harga', 'Subtotal', 'Total Transaksi', 'Cash', 'Change']]
  store.state.history.forEach((trx) => {
    trx.items.forEach((line) => {
      rows.push([
        new Date(trx.date).toLocaleString('id-ID'),
        line.name,
        line.qty,
        line.price,
        line.price * line.qty,
        trx.total,
        trx.cash,
        trx.change
      ])
    })
  })
  if (rows.length === 1) {
    notify('Belum ada histori untuk diekspor', 'error')
    return
  }
  const csv = '\uFEFF' + rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  download('cashy-history.csv', csv, 'text/csv;charset=utf-8;')
  notify('Histori diekspor ke CSV')
}

const confirmDialog = ref(false)
const confirmType = ref('all')
function openConfirm (type) {
  confirmType.value = type
  confirmDialog.value = true
}
function doConfirm () {
  if (confirmType.value === 'all') {
    store.commit('CLEAR_ALL')
    notify('Semua data dihapus')
  } else {
    store.commit('CLEAR_HISTORY')
    notify('Histori dihapus')
  }
}
</script>

<style scoped>
.settings-btn {
  min-height: 40px;
  font-size: 11px;
  letter-spacing: 0.3px;
}

.meta-card {
  border-color: var(--app-border);
  background: var(--app-surface-soft);
}
</style>
