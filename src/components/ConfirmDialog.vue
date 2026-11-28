<template>
  <BaseDialog :model-value="modelValue" :title="title" max-width="440" @update:model-value="$emit('update:modelValue', $event)">
    <div class="text-body-2 text-medium-emphasis">{{ text }}</div>
    <template #actions>
      <v-spacer />
      <v-btn variant="text" class="text-none" @click="$emit('update:modelValue', false)">Batal</v-btn>
      <v-btn color="error" variant="tonal" class="text-none font-weight-bold" @click="$emit('confirm')">
        {{ confirmLabel }}
      </v-btn>
    </template>
  </BaseDialog>
</template>

<script setup>
import BaseDialog from './BaseDialog.vue'

defineProps({
  modelValue: { type: Boolean, required: true },
  title: { type: String, default: 'Konfirmasi' },
  text: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Hapus' }
})
defineEmits(['update:modelValue', 'confirm'])
</script>
