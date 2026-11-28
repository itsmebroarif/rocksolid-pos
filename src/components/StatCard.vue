<template>
  <component
    :is="to ? 'router-link' : 'div'"
    :to="to"
    class="stat-card-link"
    :class="{ 'stat-card-link--clickable': !!to }"
  >
    <v-card class="stat-card pa-4 h-100 d-flex align-center ga-3" variant="outlined">
      <v-avatar :color="color" variant="tonal" :size="compact ? 32 : 42" class="flex-shrink-0">
        <v-icon :icon="icon" :size="compact ? 18 : 21" />
      </v-avatar>
      <div class="flex-grow-1 min-width-0">
        <div class="text-caption text-medium-emphasis text-truncate">{{ label }}</div>
        <div class="text-subtitle-1 font-weight-bold text-app text-truncate">{{ value }}</div>
        <div v-if="hint" class="text-caption text-medium-emphasis text-truncate">{{ hint }}</div>
      </div>
      <v-icon v-if="to" icon="mdi-chevron-right" size="18" color="medium-emphasis" />
    </v-card>
  </component>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  hint: { type: String, default: '' },
  icon: { type: String, default: 'mdi-chart-box-outline' },
  color: { type: String, default: 'primary' },
  compact: { type: Boolean, default: false },
  to: { type: String, default: '' }
})
</script>

<style scoped>
.stat-card-link {
  display: block;
  height: 100%;
  text-decoration: none;
  color: inherit;
}

.stat-card-link--clickable .stat-card {
  transition: box-shadow 0.15s ease, transform 0.15s ease, border-color 0.15s ease;
}

.stat-card-link--clickable:hover .stat-card {
  border-color: var(--app-accent) !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06);
  transform: translateY(-1px);
}

.stat-card {
  border-color: var(--app-border) !important;
  background: var(--app-surface-soft);
}

.min-width-0 {
  min-width: 0;
}
</style>
