<template>
  <v-chip v-if="stock <= 0" size="x-small" color="error" variant="tonal">
    {{ outLabel }}
  </v-chip>
  <v-chip v-else-if="stock <= limit" size="x-small" color="warning" variant="tonal">
    {{ lowLabel }}
  </v-chip>
</template>

<script setup>
defineProps({
  stock: { type: Number, default: 0 },
  limit: { type: Number, default: 5 },
  lowLabel: { type: String, default: 'Menipis' },
  outLabel: { type: String, default: 'Habis' }
})
</script>
