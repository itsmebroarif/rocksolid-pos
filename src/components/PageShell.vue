<template>
  <v-container
    fluid
    class="px-4 px-sm-6 py-5 py-sm-7"
    :class="{ 'page-shell--bottom': bottomPad }"
  >
    <slot />
  </v-container>
</template>

<script setup>
defineProps({
  bottomPad: { type: Boolean, default: false }
})
</script>

<style scoped>
.page-shell--bottom {
  padding-bottom: 92px !important;
}
</style>
