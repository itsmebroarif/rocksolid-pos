import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/",
    name: "dashboard",
    component: () =>
      import(/* webpackChunkName: "dashboard" */ "../views/DashboardView.vue"),
    meta: { title: "Halaman" },
  },
  {
    path: "/items",
    name: "items",
    component: () =>
      import(/* webpackChunkName: "items" */ "../views/ItemsView.vue"),
    meta: { title: "Stok Barang" },
  },
  {
    path: "/inventory",
    name: "inventory",
    component: () =>
      import(/* webpackChunkName: "inventory" */ "../views/InventoryView.vue"),
    meta: { title: "Gudang" },
  },
  {
    path: "/order",
    name: "order",
    component: () =>
      import(/* webpackChunkName: "order" */ "../views/OrderView.vue"),
    meta: { title: "Pesanan" },
  },
  {
    path: "/report",
    name: "report",
    component: () =>
      import(/* webpackChunkName: "report" */ "../views/ReportView.vue"),
    meta: { title: "Laporan" },
  },
  {
    path: "/tutorial",
    name: "tutorial",
    component: () =>
      import(/* webpackChunkName: "tutorial" */ "../views/TutorialView.vue"),
    meta: { title: "Tutorial" },
  },
  {
    path: "/history",
    name: "history",
    component: () =>
      import(/* webpackChunkName: "history" */ "../views/HistoryView.vue"),
    meta: { title: "Histori" },
  },
  {
    path: "/settings",
    name: "settings",
    component: () =>
      import(/* webpackChunkName: "settings" */ "../views/SettingsView.vue"),
    meta: { title: "Setelan" },
  },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 };
  },
});

router.afterEach((to) => {
  document.title = `${to.meta.title || "Halaman"} | CASHY Point Of Sales`;
});

export default router;
