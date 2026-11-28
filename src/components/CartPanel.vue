<template>
  <div class="cart-panel">
    <div class="d-flex justify-space-between align-start ga-3 pb-3 mb-3 cart-header">
      <div class="text-subtitle-1 font-weight-bold">Order</div>
      <div class="text-caption text-medium-emphasis text-right">{{ dateLabel }}</div>
    </div>

    <div v-if="!cartItems.length" class="text-body-2 text-medium-emphasis py-4">No Item</div>
    <div v-else class="cart-lines">
      <div v-for="line in cartItems" :key="line.itemId" class="d-flex align-center ga-2 py-2">
        <div class="flex-grow-1 min-width-0">
          <div class="text-body-2 font-weight-medium text-truncate">{{ line.item.name }}</div>
          <div class="text-caption text-medium-emphasis">{{ formatRupiah(line.item.price) }}</div>
        </div>
        <div class="d-flex align-center flex-shrink-0">
          <v-btn icon="mdi-minus" size="x-small" variant="text" density="comfortable" @click="store.commit('SET_QTY', { itemId: line.itemId, qty: line.qty - 1 })" />
          <span class="text-caption font-weight-bold px-1">{{ line.qty }}</span>
          <v-btn icon="mdi-plus" size="x-small" variant="text" density="comfortable" @click="store.commit('ADD_TO_CART', line.itemId)" />
        </div>
        <div class="text-caption font-weight-bold text-right cart-line-total">
          {{ formatRupiah(line.lineTotal) }}
        </div>
      </div>
    </div>

    <v-divider class="my-3" />

    <div class="d-flex justify-space-between align-center mb-4">
      <span class="text-body-2 font-weight-bold">Total {{ cartCount }} item</span>
      <span class="text-subtitle-1 font-weight-bold">{{ formatRupiah(total) }}</span>
    </div>

    <!-- Payment wizard -->
    <div class="payment-wizard pa-3 mb-4">
      <div class="d-flex align-center ga-2 mb-3">
        <span class="step-pill" :class="{ 'step-pill--active': !method }">1</span>
        <span class="text-caption font-weight-bold" :class="{ 'text-app': !method }">Pilih metode</span>
        <v-icon icon="mdi-chevron-right" size="16" color="medium-emphasis" />
        <span class="step-pill" :class="{ 'step-pill--active': !!method }">2</span>
        <span class="text-caption font-weight-bold" :class="{ 'text-app': !!method }">Bayar</span>
      </div>

      <v-row no-gutters class="g-2">
        <v-col cols="6">
          <button type="button" class="method-card" :class="{ 'method-card--active': method === 'cash' }" @click="chooseMethod('cash')">
            <v-icon icon="mdi-cash" size="20" />
            <span>Tunai</span>
          </button>
        </v-col>
        <v-col cols="6">
          <button type="button" class="method-card" :class="{ 'method-card--active': method === 'qris' }" @click="chooseMethod('qris')">
            <v-icon icon="mdi-qrcode" size="20" />
            <span>QRIS</span>
          </button>
        </v-col>
      </v-row>

      <div v-if="!method" class="text-caption text-medium-emphasis text-center py-4">
        Pilih metode pembayaran terlebih dahulu.
      </div>

      <div v-else-if="method === 'cash'" class="mt-3">
        <v-text-field
          v-model="cash"
          label="Uang Cash"
          type="number"
          min="0"
          hide-details
          :disabled="!cartCount"
          @keyup.enter="checkout"
        />
        <div class="d-flex justify-space-between text-caption text-medium-emphasis mt-2">
          <span>Cash</span>
          <span>{{ cash ? formatRupiah(Number(cash)) : '-' }}</span>
        </div>
        <div class="d-flex justify-space-between text-caption mt-1">
          <span class="text-medium-emphasis">Change</span>
          <span :class="change !== null && change >= 0 ? 'text-success font-weight-bold' : 'text-error'">
            {{ change !== null ? formatRupiah(change) : '-' }}
          </span>
        </div>
      </div>

      <div v-else class="mt-3">
        <template v-if="qris.image">
          <div class="d-flex justify-center qris-frame pa-2">
            <v-img :src="qris.image" max-width="140" max-height="140" contain />
          </div>
          <div class="text-caption text-medium-emphasis text-center mt-2">
            {{ qris.note || 'Scan QRIS dengan aplikasi pembayaran customer.' }}
          </div>
        </template>
        <v-alert v-else type="warning" variant="tonal" density="compact" class="mt-1 text-caption">
          QRIS belum diunggah. Tambahkan gambar QRIS di Setelan agar customer bisa scan.
          <v-btn to="/settings" size="small" variant="text" color="warning" class="text-none mt-2">Buka Setelan</v-btn>
        </v-alert>
      </div>
    </div>

    <v-row no-gutters class="g-2">
      <v-col cols="5">
        <v-btn block variant="tonal" color="medium-emphasis" class="text-none" :disabled="!cartCount && !cash" @click="clear">
          Clear
        </v-btn>
      </v-col>
      <v-col cols="7">
        <v-btn block color="var(--app-accent)" class="text-none font-weight-bold" :disabled="!canCheckout" @click="checkout">
          {{ method === 'qris' ? 'Konfirmasi QRIS' : 'Checkout' }}
        </v-btn>
      </v-col>
    </v-row>

    <div v-if="error" class="text-caption text-error mt-3">{{ error }}</div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useStore } from 'vuex'
import { formatRupiah, formatDate } from '../store'

const emit = defineEmits(['checked-out'])
const store = useStore()

const cartItems = computed(() => store.getters.cartItems)
const cartCount = computed(() => store.getters.cartCount)
const total = computed(() => store.getters.cartTotal)
const qris = computed(() => store.state.qris)

const dateLabel = formatDate(new Date())
const method = ref(null)
const cash = ref('')
const error = ref('')

const change = computed(() => {
  if (cash.value === '' || cash.value === null || Number(cash.value) < 0) return null
  return Number(cash.value) - total.value
})

const canCheckout = computed(() => {
  if (!cartCount.value) return false
  if (method.value === 'cash') return change.value !== null && change.value >= 0
  if (method.value === 'qris') return !!qris.value.image
  return false
})

function chooseMethod (value) {
  method.value = value
  error.value = ''
  cash.value = ''
}

function clear () {
  store.commit('CLEAR_CART')
  cash.value = ''
  error.value = ''
  method.value = null
}

function checkout () {
  if (!canCheckout.value) {
    error.value = method.value === 'qris'
      ? 'Gambar QRIS belum tersedia.'
      : cartCount.value ? 'Uang cash kurang dari total belanja.' : 'Keranjang masih kosong.'
    return
  }

  const short = cartItems.value.find((line) => line.item.stock < line.qty)
  if (short) {
    error.value = `Stok ${short.item.name} tidak cukup (tersedia ${short.item.stock}).`
    return
  }

  const items = cartItems.value.map((line) => ({
    name: line.item.name,
    price: line.item.price,
    cost: Number(line.item.cost) || 0,
    qty: line.qty
  }))
  const cogs = items.reduce((sum, line) => sum + line.cost * line.qty, 0)
  const isQris = method.value === 'qris'

  store.commit('ADD_HISTORY', {
    date: new Date().toISOString(),
    items,
    total: total.value,
    cogs,
    profit: total.value - cogs,
    paymentMethod: method.value,
    cash: isQris ? total.value : Number(cash.value),
    change: isQris ? 0 : change.value,
    business: { ...store.state.business }
  })

  cartItems.value.forEach((line) => {
    store.commit('ADJUST_STOCK', {
      itemId: line.itemId,
      qty: line.qty,
      type: 'sale',
      note: isQris ? 'Penjualan QRIS' : 'Penjualan kasir'
    })
  })

  store.commit('CLEAR_CART')
  cash.value = ''
  error.value = ''
  method.value = null
  emit('checked-out', store.state.history[0]?.id)
}
</script>

<style scoped>
.cart-panel {
  width: 100%;
}

.cart-header,
.cart-lines {
  border-bottom: 1px solid var(--app-border);
}

.cart-lines {
  border-bottom: 0;
}

.min-width-0 {
  min-width: 0;
}

.cart-line-total {
  min-width: 78px;
}

.payment-wizard {
  border: 1px solid var(--app-border);
  border-radius: 12px;
  background: var(--app-surface);
}

.step-pill {
  width: 19px;
  height: 19px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--app-border);
  color: var(--app-text-muted);
  font-size: 10px;
  font-weight: 700;
}

.step-pill--active {
  background: var(--app-accent);
  color: #fff;
}

.method-card {
  width: 100%;
  min-height: 62px;
  border: 1px solid var(--app-border);
  border-radius: 10px;
  background: var(--app-surface);
  color: var(--app-text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
}

.method-card:hover {
  border-color: var(--app-accent);
}

.method-card--active {
  border-color: var(--app-accent);
  background: rgba(66, 87, 217, 0.08);
  color: var(--app-accent);
}

.qris-frame {
  border: 1px dashed var(--app-border);
  border-radius: 10px;
  background: #fff;
}
</style>
