<template>
  <PageShell>
    <!-- Categories -->
    <section class="page-section">
      <SectionHeader title="Category">
        <template #actions>
          <SortControl v-model="categorySort" :options="categorySortOptions" />
          <v-btn
            color="var(--app-accent)"
            size="small"
            prepend-icon="mdi-plus"
            class="text-none"
            @click="openCategory()"
          >
            Add Category
          </v-btn>
        </template>
      </SectionHeader>

      <div v-if="sortedCategories.length" class="category-grid">
        <v-card
          v-for="category in sortedCategories"
          :key="category.id"
          class="category-card d-flex align-center ga-3 pa-3 anim-rise"
          variant="outlined"
        >
          <v-avatar color="primary" variant="tonal" size="38">
            <v-icon icon="mdi-shape-outline" size="20" />
          </v-avatar>
          <div class="flex-grow-1 min-width-0">
            <div class="text-body-2 font-weight-bold text-truncate">
              {{ category.name }}
            </div>
            <div class="text-caption text-medium-emphasis">
              {{ itemCount(category.id) }}
              {{ itemCount(category.id) === 1 ? "item" : "items" }}
            </div>
          </div>
          <div class="d-flex">
            <v-btn
              icon="mdi-pencil-outline"
              size="small"
              variant="text"
              density="comfortable"
              @click="openCategory(category)"
            />
            <v-btn
              icon="mdi-delete-outline"
              size="small"
              variant="text"
              density="comfortable"
              color="error"
              @click="confirmDelete('category', category)"
            />
          </div>
        </v-card>
      </div>
      <EmptyState
        v-else
        icon="mdi-shape-outline"
        title="No Category"
        subtitle="Tambahkan kategori untuk mengelompokkan barang Anda."
      />
    </section>

    <!-- Items -->
    <section class="page-section">
      <SectionHeader title="Items">
        <template #actions>
          <SortControl
            :model-value="itemSort"
            :options="itemSortOptions"
            @update:model-value="setItemSort"
          />
          <v-btn
            color="var(--app-accent)"
            size="small"
            prepend-icon="mdi-plus"
            class="text-none"
            @click="openItem()"
          >
            Add Item
          </v-btn>
        </template>
      </SectionHeader>

      <div v-if="sortedItems.length" class="item-grid">
        <v-card
          v-for="item in sortedItems"
          :key="item.id"
          class="item-card pa-4 anim-rise"
          variant="outlined"
        >
          <div class="d-flex justify-space-between align-start ga-2">
            <v-avatar
              color="primary"
              variant="tonal"
              size="40"
              class="flex-shrink-0"
            >
              <v-icon icon="mdi-package-variant-closed" size="21" />
            </v-avatar>
            <div class="d-flex">
              <v-btn
                icon="mdi-pencil-outline"
                size="small"
                variant="text"
                density="comfortable"
                @click="openItem(item)"
              />
              <v-btn
                icon="mdi-delete-outline"
                size="small"
                variant="text"
                density="comfortable"
                color="error"
                @click="confirmDelete('item', item)"
              />
            </div>
          </div>
          <div class="text-body-1 font-weight-bold mt-3 text-truncate">
            {{ item.name }}
          </div>
          <v-chip
            v-if="categoryName(item.categoryId)"
            size="x-small"
            variant="tonal"
            color="primary"
            class="mt-2"
          >
            {{ categoryName(item.categoryId) }}
          </v-chip>
          <div class="d-flex justify-space-between align-end mt-4">
            <div
              class="text-subtitle-2 font-weight-bold"
              style="color: var(--app-accent)"
            >
              {{ formatRupiah(item.price) }}
            </div>
            <div class="text-caption text-medium-emphasis">
              Stok: {{ item.stock }}
            </div>
          </div>
          <div class="text-caption text-medium-emphasis mt-1">
            Modal: {{ formatRupiah(item.cost || 0) }}
          </div>
          <StatusChip
            :stock="Number(item.stock) || 0"
            :limit="lowLimit"
            class="mt-2"
          />
        </v-card>
      </div>
      <EmptyState
        v-else
        icon="mdi-package-variant"
        title="No Item"
        subtitle="Tambahkan barang pertama Anda untuk mulai bertransaksi."
      />
    </section>

    <!-- Category form -->
    <BaseDialog
      v-model="categoryDialog"
      :title="categoryForm.id ? 'Edit Category' : 'Add Category'"
      max-width="460"
      persistent
    >
      <v-text-field
        v-model="categoryForm.name"
        label="Nama Kategori"
        placeholder="Contoh: Makanan"
        autofocus
        @keyup.enter="saveCategory"
      />
      <template #actions>
        <v-spacer />
        <v-btn variant="text" class="text-none" @click="categoryDialog = false"
          >Batal</v-btn
        >
        <v-btn
          color="var(--app-accent)"
          class="text-none font-weight-bold"
          :disabled="!categoryForm.name.trim()"
          @click="saveCategory"
          >Simpan</v-btn
        >
      </template>
    </BaseDialog>

    <!-- Item form -->
    <BaseDialog
      v-model="itemDialog"
      :title="itemForm.id ? 'Edit Item' : 'Add Item'"
      max-width="520"
      persistent
    >
      <v-text-field
        v-model="itemForm.name"
        label="Nama Barang"
        placeholder="Contoh: Kopi Susu"
        class="mb-2"
      />
      <v-select
        v-model="itemForm.categoryId"
        :items="categories"
        item-title="name"
        item-value="id"
        label="Kategori"
        clearable
        class="mb-2"
      />
      <v-row no-gutters class="g-3">
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="itemForm.price"
            label="Harga Jual"
            type="number"
            min="0"
            prefix="Rp."
            placeholder="0"
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="itemForm.cost"
            label="Harga Modal"
            type="number"
            min="0"
            prefix="Rp."
            placeholder="0"
            hint="Untuk hitung laba"
            persistent-hint
          />
        </v-col>
        <v-col cols="12" sm="6">
          <v-text-field
            v-model="itemForm.stock"
            label="Stok"
            type="number"
            min="0"
          />
        </v-col>
      </v-row>
      <template #actions>
        <v-spacer />
        <v-btn variant="text" class="text-none" @click="itemDialog = false"
          >Batal</v-btn
        >
        <v-btn
          color="var(--app-accent)"
          class="text-none font-weight-bold"
          :disabled="!itemForm.name.trim() || Number(itemForm.price) <= 0"
          @click="saveItem"
        >
          Simpan
        </v-btn>
      </template>
    </BaseDialog>

    <ConfirmDialog
      v-model="deleteDialog"
      :title="`Hapus ${deleteTarget.type}?`"
      :text="deleteText"
      @confirm="doDelete"
    />

    <v-snackbar
      v-model="snack"
      location="bottom"
      :timeout="2200"
      color="success"
      class="text-none"
    >
      {{ snackText }}
    </v-snackbar>
  </PageShell>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import { useStore } from "vuex";
import BaseDialog from "../components/BaseDialog.vue";
import ConfirmDialog from "../components/ConfirmDialog.vue";
import EmptyState from "../components/EmptyState.vue";
import PageShell from "../components/PageShell.vue";
import SectionHeader from "../components/SectionHeader.vue";
import SortControl from "../components/SortControl.vue";
import StatusChip from "../components/StatusChip.vue";
import { formatRupiah, LOW_STOCK_LIMIT } from "../store";

const store = useStore();
const lowLimit = LOW_STOCK_LIMIT;
const categories = computed(() => store.state.categories);
const items = computed(() => store.state.items);
const sortedItems = computed(() => store.getters.sortedItems);

const categorySortOptions = [
  {
    value: "name-asc",
    label: "Nama A–Z",
    icon: "mdi-sort-alphabetical-ascending",
  },
  {
    value: "name-desc",
    label: "Nama Z–A",
    icon: "mdi-sort-alphabetical-descending",
  },
  { value: "newest", label: "Terbaru", icon: "mdi-clock-outline" },
];
const itemSortOptions = [
  {
    value: "name-asc",
    label: "Nama A–Z",
    icon: "mdi-sort-alphabetical-ascending",
  },
  {
    value: "name-desc",
    label: "Nama Z–A",
    icon: "mdi-sort-alphabetical-descending",
  },
  {
    value: "price-asc",
    label: "Harga Terendah",
    icon: "mdi-sort-numeric-ascending",
  },
  {
    value: "price-desc",
    label: "Harga Tertinggi",
    icon: "mdi-sort-numeric-descending",
  },
  { value: "newest", label: "Terbaru", icon: "mdi-clock-outline" },
];

const categorySort = ref("name-asc");
const itemSort = computed(() => store.state.sort.items);
function setItemSort(value) {
  store.commit("SET_SORT", { key: "items", value });
}

const sortedCategories = computed(() => {
  const list = [...categories.value];
  if (categorySort.value === "name-desc")
    return list.sort((a, b) => a.name.localeCompare(b.name) * -1);
  if (categorySort.value === "newest")
    return list.sort((a, b) => b.createdAt - a.createdAt);
  return list.sort((a, b) => a.name.localeCompare(b.name));
});

function categoryName(id) {
  return categories.value.find((c) => c.id === id)?.name || "";
}
function itemCount(id) {
  return items.value.filter((i) => i.categoryId === id).length;
}

const categoryDialog = ref(false);
const categoryForm = reactive({ id: null, name: "" });
function openCategory(category) {
  categoryForm.id = category?.id || null;
  categoryForm.name = category?.name || "";
  categoryDialog.value = true;
}
function saveCategory() {
  const name = categoryForm.name.trim();
  if (!name) return;
  if (categoryForm.id)
    store.commit("UPDATE_CATEGORY", { id: categoryForm.id, name });
  else store.commit("ADD_CATEGORY", { name });
  categoryDialog.value = false;
  notify("Kategori tersimpan");
}

const itemDialog = ref(false);
const itemForm = reactive({
  id: null,
  name: "",
  categoryId: null,
  price: "",
  cost: "",
  stock: 0,
});
function openItem(item) {
  itemForm.id = item?.id || null;
  itemForm.name = item?.name || "";
  itemForm.categoryId = item?.categoryId || null;
  itemForm.price = item?.price || "";
  itemForm.cost = item?.cost || "";
  itemForm.stock = item?.stock ?? 0;
  itemDialog.value = true;
}
function saveItem() {
  const payload = {
    name: itemForm.name.trim(),
    categoryId: itemForm.categoryId || null,
    price: Number(itemForm.price) || 0,
    cost: Number(itemForm.cost) || 0,
    stock: Number(itemForm.stock) || 0,
  };
  if (itemForm.id) store.commit("UPDATE_ITEM", { id: itemForm.id, ...payload });
  else store.commit("ADD_ITEM", payload);
  itemDialog.value = false;
  notify("Barang tersimpan");
}

const deleteDialog = ref(false);
const deleteTarget = reactive({ type: "", id: null, name: "" });
const deleteText = computed(
  () =>
    `"${deleteTarget.name}" akan dihapus. Tindakan ini tidak dapat dibatalkan.`,
);
function confirmDelete(type, target) {
  deleteTarget.type = type;
  deleteTarget.id = target.id;
  deleteTarget.name = target.name;
  deleteDialog.value = true;
}
function doDelete() {
  if (deleteTarget.type === "category")
    store.commit("DELETE_CATEGORY", deleteTarget.id);
  else store.commit("DELETE_ITEM", deleteTarget.id);
  notify(`${deleteTarget.type === "category" ? "Kategori" : "Barang"} dihapus`);
}

const snack = ref(false);
const snackText = ref("");
function notify(text) {
  snackText.value = text;
  snack.value = true;
}
</script>

<style scoped>
.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 12px;
}

.item-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 12px;
}

.category-card,
.item-card {
  border-color: var(--app-border) !important;
  transition: box-shadow 0.15s ease, transform 0.15s ease;
}

.category-card:hover,
.item-card:hover {
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.07);
  transform: translateY(-1px);
}

.min-width-0 {
  min-width: 0;
}
</style>
