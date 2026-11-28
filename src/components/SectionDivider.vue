<template>
  <div class="section-divider my-7">
    <span class="divider-line" />
    <div class="divider-label">
      <v-icon v-if="icon" :icon="icon" size="16" class="mr-1" />
      <span>{{ label }}</span>
      <span v-if="subtitle" class="divider-subtitle">· {{ subtitle }}</span>
    </div>
    <span class="divider-line" />
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  subtitle: { type: String, default: '' },
  icon: { type: String, default: '' }
})
</script>

<style scoped>
.section-divider {
  display: flex;
  align-items: center;
  gap: 12px;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: var(--app-divider);
  min-width: 16px;
}

.divider-label {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.divider-subtitle {
  font-weight: 500;
  letter-spacing: 0;
  text-transform: none;
  color: var(--app-text-muted);
  opacity: 0.75;
  margin-left: 2px;
}
</style>
