<template>
  <v-dialog
    :model-value="modelValue"
    :max-width="maxWidth"
    :persistent="persistent"
    transition="dialog-elegant"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <v-card rounded="xl" class="pa-2 dialog-surface overflow-hidden">
      <div class="dialog-accent" />
      <v-card-title v-if="title || $slots.title" class="text-subtitle-1 font-weight-bold px-5 pt-5">
        <slot name="title">{{ title }}</slot>
      </v-card-title>
      <v-card-text v-if="$slots.default" class="px-5 pb-2">
        <slot />
      </v-card-text>
      <v-card-actions v-if="$slots.actions" class="px-5 pb-4">
        <slot name="actions" />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
defineProps({
  modelValue: { type: Boolean, required: true },
  title: { type: String, default: '' },
  maxWidth: { type: [String, Number], default: 480 },
  persistent: { type: Boolean, default: false }
})
defineEmits(['update:modelValue'])
</script>

<style scoped>
.dialog-surface {
  background: var(--app-surface);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.22) !important;
}

.dialog-accent {
  height: 3px;
  background: var(--app-accent);
  border-radius: 999px;
  width: 46px;
  margin: 8px auto 0;
}
</style>
