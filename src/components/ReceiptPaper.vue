<template>
  <div class="receipt-wrap">
    <div class="receipt-edge receipt-edge--top" />
    <div id="receipt-print" class="receipt-paper pa-4 pa-sm-5">
      <div class="receipt-center biz-name">{{ business.name }}</div>
      <div v-if="business.address" class="receipt-center biz-meta">{{ business.address }}</div>
      <div class="receipt-center biz-meta">
        <span v-if="business.phone">Telp: {{ business.phone }}</span>
        <span v-if="business.email"> · {{ business.email }}</span>
      </div>
      <div v-if="business.taxId" class="receipt-center biz-meta">NPWP: {{ business.taxId }}</div>

      <div class="receipt-dash" />

      <div class="receipt-row">
        <span>{{ formatDate(transaction.date) }}</span>
        <span>#{{ shortId }}</span>
      </div>
      <div class="receipt-row">
        <span>Kasir</span>
        <span>CASHY POS</span>
      </div>

      <div class="receipt-dash" />

      <div v-for="(line, index) in transaction.items" :key="index" class="receipt-item">
        <div class="receipt-row">
          <span>{{ line.qty }}x {{ line.name }}</span>
          <span>{{ formatRupiah(line.price * line.qty) }}</span>
        </div>
        <div v-if="line.price !== undefined" class="receipt-row receipt-sub">
          <span>@ {{ formatRupiah(line.price) }}</span>
          <span />
        </div>
      </div>

      <div class="receipt-dash" />

      <div class="receipt-row receipt-total">
        <span>TOTAL</span>
        <span>{{ formatRupiah(transaction.total) }}</span>
      </div>
      <div class="receipt-row">
        <span>Metode</span>
        <span>{{ paymentLabel }}</span>
      </div>
      <template v-if="isCash">
        <div class="receipt-row">
          <span>Cash</span>
          <span>{{ formatRupiah(transaction.cash) }}</span>
        </div>
        <div class="receipt-row">
          <span>Kembalian</span>
          <span>{{ formatRupiah(transaction.change) }}</span>
        </div>
      </template>

      <div class="receipt-dash" />
      <div class="receipt-center receipt-footer">*** {{ business.footer }} ***</div>
      <div class="receipt-barcode" aria-hidden="true">||||| ||| || ||||| || | ||| |||</div>
      <div class="receipt-center receipt-sub">-- Terima kasih --</div>
    </div>
    <div class="receipt-edge receipt-edge--bottom" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from 'vuex'
import { formatRupiah, formatDate } from '../store'

const props = defineProps({
  transaction: { type: Object, required: true }
})

const store = useStore()
const business = computed(() => ({ ...store.state.business, ...(props.transaction.business || {}) }))
const shortId = computed(() => (props.transaction.id || '').split('-').pop().toUpperCase().slice(0, 6))
const isCash = computed(() => props.transaction.paymentMethod !== 'qris')
const paymentLabel = computed(() => (props.transaction.paymentMethod === 'qris' ? 'QRIS' : 'Tunai / Cash'))
</script>

<style scoped>
.receipt-wrap {
  width: 100%;
  max-width: 330px;
  margin: 0 auto;
  filter: drop-shadow(0 10px 20px rgba(0, 0, 0, 0.18));
}

.receipt-paper {
  background: #fffdf6;
  color: #141414;
  font-family: 'Courier New', Courier, monospace;
  font-size: 12px;
  line-height: 1.5;
  border-left: 1px solid rgba(0, 0, 0, 0.06);
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}

.receipt-edge {
  height: 8px;
  background: radial-gradient(circle at 6px 0, transparent 5.5px, #fffdf6 6px) repeat-x;
  background-size: 12px 8px;
}

.receipt-edge--bottom {
  transform: rotate(180deg);
}

.receipt-center {
  text-align: center;
}

.biz-name {
  font-size: 15px;
  font-weight: 900;
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.biz-meta,
.receipt-sub {
  font-size: 10.5px;
  color: #4a4a4a;
}

.receipt-dash {
  border-top: 1px dashed #9a9a9a;
  margin: 8px 0;
}

.receipt-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.receipt-row > span:last-child {
  text-align: right;
}

.receipt-total {
  font-size: 13px;
  font-weight: 900;
}

.receipt-footer {
  font-size: 11px;
  font-weight: 700;
  margin-top: 4px;
}

.receipt-barcode {
  overflow: hidden;
  white-space: nowrap;
  text-align: center;
  letter-spacing: 3px;
  font-size: 20px;
  margin: 12px 0 2px;
  color: #141414;
}
</style>

<style>
@media print {
  @page {
    size: 80mm auto;
    margin: 0;
  }

  body * {
    visibility: hidden !important;
  }

  #receipt-print,
  #receipt-print * {
    visibility: visible !important;
  }

  #receipt-print {
    position: absolute !important;
    left: 0;
    top: 0;
    width: 80mm;
    box-shadow: none !important;
    filter: none !important;
    border: 0 !important;
  }
}
</style>
