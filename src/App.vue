<template>
  <v-app>
    <!-- Top bar -->
    <v-app-bar app flat height="56" color="#1f2033" class="pos-topbar">
      <template #prepend>
        <v-btn
          v-if="!mobile"
          :icon="sidebarRail ? 'mdi-menu-open' : 'mdi-menu'"
          color="white"
          variant="text"
          size="small"
          class="ml-2 mr-1"
          aria-label="Perkecil atau besarkan sidebar"
          title="Perkecil / besarkan sidebar"
          @click="store.commit('TOGGLE_SIDEBAR')"
        />
      </template>
      <v-app-bar-title class="text-white font-weight-bold text-body-1">
        Aplikasi Kasir <span class="text-caption text-grey-lighten-1 font-weight-regular ml-1">v1.0</span>
      </v-app-bar-title>
      <template #append>
        <v-btn
          icon="mdi-help-circle-outline"
          color="white"
          variant="text"
          size="small"
          class="mr-1"
          to="/tutorial"
          aria-label="Tutorial"
          title="Tutorial"
        />
        <v-btn
          :icon="isDark ? 'mdi-weather-sunny' : 'mdi-weather-night'"
          color="white"
          variant="text"
          size="small"
          class="mr-1"
          :aria-label="isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'"
          :title="isDark ? 'Mode terang' : 'Mode gelap'"
          @click="store.commit('TOGGLE_THEME_MODE')"
        />
        <v-btn
          v-if="cartCount"
          icon="mdi-cart"
          :badge="cartCount"
          color="primary"
          size="small"
          variant="tonal"
          class="mr-2"
          to="/order"
          aria-label="Lihat keranjang"
        />
      </template>
    </v-app-bar>

    <!-- Desktop sidebar -->
    <v-navigation-drawer
      v-if="!mobile"
      app
      permanent
      width="206"
      :rail="sidebarRail"
      :rail-width="68"
      class="pos-drawer"
    >
      <v-list nav density="compact" class="pt-4 px-2">
        <v-list-item
          v-for="item in navItems"
          :key="item.name"
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.label"
          color="var(--app-accent)"
          class="mb-1 rounded-lg"
        />
      </v-list>

      <template #append>
        <div v-if="sidebarRail" class="d-flex flex-column align-center ga-2 py-4">
          <v-btn icon="mdi-heart-outline" size="small" variant="text" color="medium-emphasis" href="https://trakteer.id/itsmebroarif/tip?open=true" target="_blank" rel="noopener" aria-label="Donate" title="Donate" />
          <v-btn icon="mdi-palette-outline" size="small" variant="text" color="medium-emphasis" to="/settings" aria-label="Tema" title="Tema" />
        </div>
        <div v-else class="px-5 pb-5">
          <a
            href="https://trakteer.id/itsmebroarif/tip?open=true"
            target="_blank"
            rel="noopener"
            class="donate-link text-caption font-weight-medium text-decoration-none"
          >Donate</a>
          <div class="d-flex align-center ga-2 my-3">
            <v-divider />
            <span class="text-caption text-medium-emphasis flex-shrink-0">Themes</span>
            <v-divider />
          </div>
          <ThemeSwatches :model-value="themeColor" @update:model-value="setColor" />
        </div>
      </template>
    </v-navigation-drawer>

    <!-- Page content -->
    <v-main>
      <div class="page-wrap">
        <router-view v-slot="{ Component, route: currentRoute }">
          <transition name="page" mode="out-in">
            <component :is="Component" :key="currentRoute.fullPath" />
          </transition>
        </router-view>
      </div>
    </v-main>

    <!-- Mobile bottom navigation -->
    <v-bottom-navigation
      v-if="mobile"
      v-model="activeNav"
      app
      grow
      height="66"
      color="var(--app-accent)"
      class="pos-bottom-nav"
    >
      <v-btn
        v-for="item in navItems"
        :key="item.name"
        :value="item.name"
        :to="item.to"
        class="text-none"
      >
        <v-icon>{{ item.icon }}</v-icon>
        <span class="nav-label">{{ item.short }}</span>
      </v-btn>
    </v-bottom-navigation>
  </v-app>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { useDisplay } from 'vuetify'
import ThemeSwatches from './components/ThemeSwatches.vue'

const route = useRoute()
const store = useStore()
const { mobile } = useDisplay()

const navItems = [
  { name: 'dashboard', label: 'Halaman', short: 'Halaman', icon: 'mdi-view-dashboard-outline', to: '/' },
  { name: 'items', label: 'Stok Barang', short: 'Stok', icon: 'mdi-package-variant-closed', to: '/items' },
  { name: 'inventory', label: 'Gudang', short: 'Gudang', icon: 'mdi-warehouse', to: '/inventory' },
  { name: 'order', label: 'Pesanan', short: 'Pesanan', icon: 'mdi-cart-outline', to: '/order' },
  { name: 'report', label: 'Laporan', short: 'Laporan', icon: 'mdi-chart-line', to: '/report' },
  { name: 'history', label: 'Histori', short: 'Histori', icon: 'mdi-history', to: '/history' },
  { name: 'settings', label: 'Setelan', short: 'Setelan', icon: 'mdi-cog-outline', to: '/settings' }
]

const activeNav = ref(route.name)
watch(() => route.name, (name) => { activeNav.value = name })

const themeColor = computed(() => store.state.themeColor)
const sidebarRail = computed(() => store.state.sidebarRail)
const isDark = computed(() => store.state.themeMode === 'dark')
const cartCount = computed(() => store.getters.cartCount)

function setColor (color) {
  store.commit('SET_THEME_COLOR', color)
}
</script>

<style>
:root {
  --app-accent: #4257d9;
  --app-surface: #ffffff;
  --app-surface-soft: #f7f7fa;
  --app-surface-muted: #dedee2;
  --app-border: rgba(0, 0, 0, 0.1);
  --app-divider: rgba(0, 0, 0, 0.12);
  --app-text: #2b2b33;
  --app-text-muted: #6c757d;
  --app-hover: rgba(0, 0, 0, 0.035);
  --app-sidebar: #d6d6da;
  --app-drawer-active: rgba(255, 255, 255, 0.42);
}

.v-theme--dark {
  --app-surface: #1e1e28;
  --app-surface-soft: #24242f;
  --app-surface-muted: #2b2b38;
  --app-border: rgba(255, 255, 255, 0.12);
  --app-divider: rgba(255, 255, 255, 0.16);
  --app-text: #ededf3;
  --app-text-muted: #a8a8b5;
  --app-hover: rgba(255, 255, 255, 0.06);
  --app-sidebar: #17171f;
  --app-drawer-active: rgba(255, 255, 255, 0.09);
}

html,
body,
#app {
  min-height: 100%;
}

body {
  background: var(--app-surface);
}

.text-app {
  color: var(--app-text) !important;
}

.text-app-muted {
  color: var(--app-text-muted) !important;
}

.pos-topbar {
  letter-spacing: 0.2px;
}

.pos-drawer {
  background: var(--app-sidebar) !important;
}

.pos-drawer .v-list-item-title {
  font-size: 14px;
  font-weight: 500;
}

.pos-drawer .v-list-item--active {
  background: var(--app-drawer-active) !important;
  font-weight: 700;
}

.donate-link {
  color: var(--app-text-muted) !important;
}

.page-wrap {
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
}

.page-section + .page-section {
  margin-top: 28px;
}

.section-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--app-text);
  line-height: 1.3;
}

.pos-bottom-nav {
  border-top: 1px solid var(--app-border) !important;
  padding-bottom: env(safe-area-inset-bottom);
}

.pos-bottom-nav .nav-label {
  font-size: 10px;
  line-height: 1.2;
  margin-top: 2px;
}

.pos-bottom-nav .v-btn {
  min-width: 0 !important;
  width: 100% !important;
  flex: 1 1 0 !important;
  padding-left: 1px !important;
  padding-right: 1px !important;
}

@media (max-width: 420px) {
  .pos-bottom-nav .nav-label {
    font-size: 9px;
  }
}

/* Page transition */
.page-enter-active {
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.page-leave-active {
  transition: opacity 0.15s ease;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

.page-leave-to {
  opacity: 0;
}

/* Elegant dialog transition */
.dialog-elegant-enter-active {
  transition: opacity 0.26s ease, transform 0.26s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.dialog-elegant-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.dialog-elegant-enter-from {
  opacity: 0;
  transform: translateY(16px) scale(0.97);
}

.dialog-elegant-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}

/* Subtle entrance animation */
@keyframes app-rise {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.anim-rise {
  animation: app-rise 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.001ms !important;
    transition-duration: 0.001ms !important;
  }
}
</style>
