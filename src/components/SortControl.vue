<template>
  <!-- Desktop: compact dropdown -->
  <v-menu v-if="!mobile" v-model="menu" :close-on-content-click="false" location="bottom end" offset="4">
    <template #activator="{ props: activator }">
      <v-btn
        v-bind="activator"
        variant="outlined"
        color="primary"
        size="small"
        prepend-icon="mdi-sort"
        class="text-none"
      >
        {{ selectedLabel }}
        <v-icon end icon="mdi-chevron-down" size="18" />
      </v-btn>
    </template>
    <v-list density="compact" min-width="210" class="py-1">
      <v-list-subheader class="text-caption text-medium-emphasis">URUTKAN BERDASARKAN</v-list-subheader>
      <v-list-item
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        :prepend-icon="option.icon || 'mdi-checkbox-blank-circle-outline'"
        :active="modelValue === option.value"
        active-color="primary"
        @click="choose(option.value)"
      >
        <v-list-item-title class="text-body-2">{{ option.label }}</v-list-item-title>
        <template #append>
          <v-icon v-if="modelValue === option.value" icon="mdi-check" color="primary" size="18" />
        </template>
      </v-list-item>
    </v-list>
  </v-menu>

  <!-- Mobile: bottom sheet with large, thumb-friendly rows -->
  <div v-else>
    <v-btn
      variant="outlined"
      color="primary"
      size="small"
      prepend-icon="mdi-sort"
      class="text-none"
      @click="sheet = true"
    >
      Urutkan: {{ selectedLabel }}
    </v-btn>

    <v-bottom-sheet v-model="sheet" inset>
      <v-card rounded="t-xl" class="pa-2 pb-6">
        <div class="sheet-handle mx-auto my-3" />
        <div class="px-4 pb-2 text-subtitle-2 font-weight-bold">Urutkan berdasarkan</div>
        <v-list>
          <v-list-item
            v-for="option in options"
            :key="option.value"
            :prepend-icon="option.icon || 'mdi-checkbox-blank-circle-outline'"
            :active="modelValue === option.value"
            active-color="primary"
            class="px-4 py-3"
            @click="choose(option.value)"
          >
            <v-list-item-title>{{ option.label }}</v-list-item-title>
            <template #append>
              <v-icon v-if="modelValue === option.value" icon="mdi-check-circle" color="primary" size="22" />
            </template>
          </v-list-item>
        </v-list>
      </v-card>
    </v-bottom-sheet>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'

const props = defineProps({
  modelValue: { type: String, required: true },
  options: { type: Array, required: true },
  label: { type: String, default: 'Urutkan' }
})
const emit = defineEmits(['update:modelValue'])

const { mobile } = useDisplay()
const menu = ref(false)
const sheet = ref(false)

const selectedLabel = computed(
  () => props.options.find((o) => o.value === props.modelValue)?.label || props.label
)

function choose (value) {
  emit('update:modelValue', value)
  menu.value = false
  sheet.value = false
}
</script>

<style scoped>
.sheet-handle {
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: var(--app-border);
}
</style>
