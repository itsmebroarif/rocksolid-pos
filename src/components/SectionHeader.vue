<template>
  <div class="section-head mb-4">
    <div class="min-width-0">
      <h1 v-if="h1" class="section-title">{{ title }}</h1>
      <h2 v-else class="section-title">{{ title }}</h2>
      <div v-if="subtitle" class="text-caption text-medium-emphasis mt-1">{{ subtitle }}</div>
    </div>
    <div v-if="$slots.actions" class="section-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  h1: { type: Boolean, default: false }
})
</script>

<style scoped>
.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.section-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-left: auto;
}

.min-width-0 {
  min-width: 0;
}
</style>
