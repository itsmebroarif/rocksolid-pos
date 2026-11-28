<template>
  <v-alert
    v-if="visible"
    :type="type"
    :icon="icon || defaultIcon"
    :variant="variant"
    density="compact"
    rounded="lg"
    class="app-alert mb-4"
    :closable="closable"
    border="start"
    @click:close="visible = false"
  >
    <div v-if="title" class="text-body-2 font-weight-bold alert-title">{{ title }}</div>
    <div v-if="text" class="text-caption alert-text mt-1">{{ text }}</div>
    <slot />
  </v-alert>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: true },
  type: { type: String, default: 'info' },
  title: { type: String, default: '' },
  text: { type: String, default: '' },
  icon: { type: String, default: '' },
  variant: { type: String, default: 'tonal' },
  closable: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue'])

const icons = {
  info: 'mdi-information-outline',
  success: 'mdi-check-circle-outline',
  warning: 'mdi-alert-outline',
  error: 'mdi-close-circle-outline'
}
const defaultIcon = computed(() => icons[props.type] || icons.info)

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})
</script>

<style scoped>
.app-alert :deep(.v-alert__content) {
  width: 100%;
}

.alert-title,
.alert-text {
  color: inherit;
  line-height: 1.5;
}
</style>
