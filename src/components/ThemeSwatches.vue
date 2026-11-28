<template>
  <div class="d-flex flex-wrap ga-2 justify-center">
    <button
      v-for="color in colors"
      :key="color"
      type="button"
      class="swatch"
      :class="{ 'swatch--active': modelValue === color }"
      :style="{ backgroundColor: color }"
      :aria-label="`Pilih tema ${color}`"
      @click="$emit('update:modelValue', color)"
    >
      <v-icon v-if="modelValue === color" icon="mdi-check" size="14" color="white" />
    </button>
  </div>
</template>

<script setup>
import { themeColors } from '../plugins/vuetify'

defineProps({
  colors: { type: Array, default: () => themeColors },
  modelValue: { type: String, required: true }
})
defineEmits(['update:modelValue'])
</script>

<style scoped>
.swatch {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid transparent;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  outline: none;
}
.swatch:hover {
  transform: scale(1.12);
}
.swatch--active {
  border-color: var(--app-text);
  box-shadow: 0 0 0 2px var(--app-surface) inset;
}
</style>
