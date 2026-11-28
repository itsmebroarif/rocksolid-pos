import { createRouter, createWebHistory } from "vue-router";
import { setSeo } from "../plugins/seo";

const routes = [
  {
    path: "/",
    name: "dashboard",
    component: () =>
      import(/* webpackChunkName: "dashboard" */ "../views/DashboardView.vue"),
    meta: {
      title: "Halaman",
      description:
        "Dashboard CASHY Point Of Sales: ringkasan kasir, setup aplikasi, aktivitas terakhir, dan kondisi stok gudang.",
    },
  },
  {
    path: "/items",
    name: "items",
    component: () =>
      import(/* webpackChunkName: "items" */ "../views/ItemsView.vue"),
    meta: {
      title: "Stok Barang",
      description:
        "Kelola kategori dan produk: harga jual, harga modal, dan stok untuk kebutuhan kasir maupun gudang.",
    },
  },
  {
    path: "/inventory",
    name: "inventory",
    component: () =>
      import(/* webpackChunkName: "inventory" */ "../views/InventoryView.vue"),
    meta: {
      title: "Gudang",
      description:
        "Inventory management system: pantau stok, catat barang masuk/keluar, dan lihat riwayat mutasi persediaan.",
    },
  },
  {
    path: "/order",
    name: "order",
    component: () =>
      import(/* webpackChunkName: "order" */ "../views/OrderView.vue"),
    meta: {
      title: "Pesanan",
      description:
        "Buat transaksi kasir: pilih produk, bayar tunai atau QRIS, lalu cetak struk dengan rapi.",
    },
  },
  {
    path: "/report",
    name: "report",
    component: () =>
      import(/* webpackChunkName: "report" */ "../views/ReportView.vue"),
    meta: {
      title: "Laporan",
      description:
        "Laporan laba rugi: modal awal, total penjualan, HPP, keuntungan, dan log transaksi lengkap.",
    },
  },
  {
    path: "/tutorial",
    name: "tutorial",
    component: () =>
      import(/* webpackChunkName: "tutorial" */ "../views/TutorialView.vue"),
    meta: {
      title: "Tutorial",
      description:
        "Panduan lengkap menggunakan CASHY dari nol: kasir, gudang, laporan, dan pengaturan aplikasi.",
    },
  },
  {
    path: "/history",
    name: "history",
    component: () =>
      import(/* webpackChunkName: "history" */ "../views/HistoryView.vue"),
    meta: {
      title: "Histori",
      description:
        "Riwayat seluruh transaksi kasir beserta detail item, metode pembayaran, dan cetak struk.",
    },
  },
  {
    path: "/settings",
    name: "settings",
    component: () =>
      import(/* webpackChunkName: "settings" */ "../views/SettingsView.vue"),
    meta: {
      title: "Setelan",
      description:
        "Atur identitas usaha, unggah QRIS, backup data, tema warna, dan mode terang atau gelap.",
    },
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
  const title = `${to.meta.title || "Halaman"} | CASHY Point Of Sales`;
  setSeo({
    title,
    description: to.meta.description,
    path: to.fullPath,
  });
});

export default router;
