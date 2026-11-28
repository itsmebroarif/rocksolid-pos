<template>
  <div class="tutorial-step pa-4 d-flex ga-3">
    <div class="step-number flex-shrink-0">{{ number }}</div>
    <v-avatar :color="color" variant="tonal" size="40" class="flex-shrink-0">
      <v-icon :icon="icon" size="20" />
    </v-avatar>
    <div class="flex-grow-1 min-width-0">
      <div class="text-body-2 font-weight-bold">{{ title }}</div>
      <div class="text-caption text-medium-emphasis mt-1 step-description">{{ description }}</div>
      <ul v-if="tips && tips.length" class="step-tips text-caption text-medium-emphasis mb-0 mt-2 pl-5">
        <li v-for="(tip, index) in tips" :key="index">{{ tip }}</li>
      </ul>
      <v-btn
        v-if="to"
        :to="to"
        size="small"
        color="var(--app-accent)"
        variant="tonal"
        class="text-none mt-3"
        :prepend-icon="actionIcon || 'mdi-arrow-right'"
      >
        {{ actionLabel || 'Buka halaman' }}
      </v-btn>
    </div>
  </div>
</template>

<script setup>
defineProps({
  number: { type: [Number, String], required: true },
  icon: { type: String, default: 'mdi-check-circle-outline' },
  color: { type: String, default: 'primary' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  tips: { type: Array, default: () => [] },
  to: { type: String, default: '' },
  actionLabel: { type: String, default: '' },
  actionIcon: { type: String, default: '' }
})
</script>

<style scoped>
.tutorial-step {
  border: 1px solid var(--app-border);
  border-radius: 14px;
  background: var(--app-surface);
  transition: box-shadow 0.15s ease;
}

.tutorial-step:hover {
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.05);
}

.step-number {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--app-accent);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  margin-top: 7px;
}

.step-description {
  line-height: 1.55;
}

.step-tips li + li {
  margin-top: 3px;
}

.min-width-0 {
  min-width: 0;
}

@media (max-width: 599px) {
  .tutorial-step {
    flex-wrap: wrap;
  }

  .step-number {
    margin-top: 3px;
  }
}
</style>
