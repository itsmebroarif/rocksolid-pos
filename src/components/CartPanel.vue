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

    <div class="d-flex justify-space-between align-center mb-2">
      <span class="text-body-2 font-weight-bold">Total {{ cartCount }} item</span>
      <span class="text-subtitle-1 font-weight-bold">{{ formatRupiah(total) }}</span>
    </div>
    <div class="d-flex justify-space-between text-caption text-medium-emphasis mb-1">
      <span>Cash</span>
      <span>{{ cash ? formatRupiah(Number(cash)) : '-' }}</span>
    </div>
    <div class="d-flex justify-space-between text-caption text-medium-emphasis mb-4">
      <span>Change</span>
      <span :class="change !== null ? 'text-success font-weight-bold' : ''">
        {{ change !== null ? formatRupiah(change) : '-' }}
      </span>
    </div>

    <v-text-field
      v-model="cash"
      label="Cash"
      type="number"
      min="0"
      hide-details
      :disabled="!cartCount"
      @keyup.enter="checkout"
    />

    <v-row no-gutters class="g-2 mt-4">
      <v-col cols="6">
        <v-btn block variant="tonal" color="medium-emphasis" class="text-none" :disabled="!cartCount && !cash" @click="clear">
          Clear
        </v-btn>
      </v-col>
      <v-col cols="6">
        <v-btn block color="var(--app-accent)" class="text-none font-weight-bold" :disabled="!canCheckout" @click="checkout">
          Checkout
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
const cash = ref('')
const error = ref('')
const dateLabel = formatDate(new Date())

const change = computed(() => {
  if (cash.value === '' || cash.value === null || Number(cash.value) < 0) return null
  return Number(cash.value) - total.value
})
const canCheckout = computed(() => cartCount.value > 0 && change.value !== null && change.value >= 0)

function clear () {
  store.commit('CLEAR_CART')
  cash.value = ''
  error.value = ''
}

function checkout () {
  if (!canCheckout.value) {
    error.value = cartCount.value ? 'Uang cash kurang dari total belanja.' : 'Keranjang masih kosong.'
    return
  }

  // Pastikan stok gudang mencukupi sebelum transaksi disimpan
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

  store.commit('ADD_HISTORY', {
    date: new Date().toISOString(),
    items,
    total: total.value,
    cogs,
    profit: total.value - cogs,
    cash: Number(cash.value),
    change: change.value,
    business: { ...store.state.business }
  })

  // Catat mutasi keluar ke modul inventory
  cartItems.value.forEach((line) => {
    store.commit('ADJUST_STOCK', {
      itemId: line.itemId,
      qty: line.qty,
      type: 'sale',
      note: 'Penjualan kasir'
    })
  })

  store.commit('CLEAR_CART')
  cash.value = ''
  error.value = ''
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
</style>
