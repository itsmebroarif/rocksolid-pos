<template>
  <div class="empty-state text-center py-10">
    <v-avatar size="64" color="surface-variant" class="mb-3">
      <v-icon :icon="icon" size="30" color="on-surface-variant" />
    </v-avatar>
    <div class="text-subtitle-1 font-weight-medium text-medium-emphasis">{{ title }}</div>
    <div v-if="subtitle" class="text-body-2 text-medium-emphasis mt-1">{{ subtitle }}</div>
    <slot />
  </div>
</template>

<script setup>
defineProps({
  icon: { type: String, default: 'mdi-package-variant' },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' }
})
</script>

<style scoped>
.empty-state {
  border: 1px dashed var(--app-border);
  border-radius: 14px;
  background: var(--app-hover);
}
</style>
