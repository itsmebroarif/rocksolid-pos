<template>
  <BaseDialog
    :model-value="modelValue"
    title="Struk Transaksi"
    max-width="380"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <ReceiptPaper v-if="transaction" :transaction="transaction" />
    <template #actions>
      <v-spacer />
      <v-btn variant="text" class="text-none" @click="$emit('update:modelValue', false)">Tutup</v-btn>
      <v-btn color="var(--app-accent)" class="text-none font-weight-bold" prepend-icon="mdi-printer" @click="print">
        Cetak
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script setup>
import BaseDialog from './BaseDialog.vue'
import ReceiptPaper from './ReceiptPaper.vue'

defineProps({
  modelValue: { type: Boolean, required: true },
  transaction: { type: Object, default: null }
})
defineEmits(['update:modelValue'])

function print () {
  window.print()
}
</script>
