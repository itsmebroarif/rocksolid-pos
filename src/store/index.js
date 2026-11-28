import { createStore } from 'vuex'
import { applyThemeColor, applyThemeMode } from '../plugins/vuetify'

const STORAGE_KEY = 'cashy-pos-state-v1'
export const LOW_STOCK_LIMIT = 5

export const defaultBusiness = () => ({
  name: 'CASHY Point Of Sales',
  address: 'Jl. Contoh No. 12, Kota Anda',
  phone: '0812-0000-0000',
  email: '',
  taxId: '',
  footer: 'Terima kasih telah berbelanja'
})

const defaultState = () => ({
  categories: [],
  items: [],
  cart: [],
  history: [],
  movements: [],
  themeColor: '#4257d9',
  themeMode: 'light',
  capital: 0,
  capitalUpdatedAt: null,
  business: defaultBusiness(),
  qris: { image: null, note: '' },
  sidebarRail: false,
  backedUp: false,
  sort: {
    items: 'name-asc',
    order: 'name-asc',
    history: 'date-desc',
    movements: 'date-desc'
  }
})

function loadState () {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState()
    const saved = JSON.parse(raw)
    const fresh = defaultState()
    return {
      ...fresh,
      ...saved,
      sort: { ...fresh.sort, ...(saved.sort || {}) },
      business: { ...fresh.business, ...(saved.business || {}) },
      qris: { ...fresh.qris, ...(saved.qris || {}) },
      movements: Array.isArray(saved.movements) ? saved.movements : []
    }
  } catch (e) {
    return defaultState()
  }
}

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value) || 0)

export const formatNumber = (value) =>
  new Intl.NumberFormat('id-ID').format(Number(value) || 0)

export const formatDate = (value) =>
  new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })

const store = createStore({
  state: loadState(),
  getters: {
    cartItems: (state) => state.cart
      .map((line) => {
        const item = state.items.find((i) => i.id === line.itemId)
        return item ? { ...line, item, lineTotal: item.price * line.qty } : null
      })
      .filter(Boolean),
    cartCount: (state) => state.cart.reduce((sum, line) => sum + line.qty, 0),
    cartTotal: (state, getters) => getters.cartItems.reduce((sum, line) => sum + line.lineTotal, 0),

    setupProgress: (state) => {
      let done = 0
      if (state.categories.length) done++
      if (state.items.length) done++
      if (state.history.length) done++
      if (state.backedUp) done++
      return Math.round((done / 4) * 100)
    },

    // Finance getters
    totalRevenue: (state) => state.history.reduce((sum, trx) => sum + (Number(trx.total) || 0), 0),
    totalCogs: (state) => state.history.reduce((sum, trx) => sum + (Number(trx.cogs) || 0), 0),
    grossProfit: (state, getters) => getters.totalRevenue - getters.totalCogs,
    endingBalance: (state, getters) => (Number(state.capital) || 0) + getters.grossProfit,
    missingCostCount: (state) => state.items.filter((item) => !Number(item.cost)).length,
    profitByItem: (state) => {
      const map = {}
      state.history.forEach((trx) => {
        ;(trx.items || []).forEach((line) => {
          const key = line.name
          if (!map[key]) map[key] = { name: key, qty: 0, revenue: 0, cogs: 0, profit: 0 }
          map[key].qty += line.qty || 0
          map[key].revenue += (line.price || 0) * (line.qty || 0)
          map[key].cogs += (line.cost || 0) * (line.qty || 0)
          map[key].profit += ((line.price || 0) - (line.cost || 0)) * (line.qty || 0)
        })
      })
      return Object.values(map).sort((a, b) => b.revenue - a.revenue)
    },

    // Inventory getters
    totalStockQty: (state) => state.items.reduce((sum, item) => sum + (Number(item.stock) || 0), 0),
    totalStockValue: (state) => state.items.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.stock) || 0), 0),
    lowStockItems: (state) => state.items
      .filter((item) => item.stock > 0 && item.stock <= LOW_STOCK_LIMIT)
      .sort((a, b) => a.stock - b.stock),
    outOfStockItems: (state) => state.items.filter((item) => item.stock <= 0),
    sortedMovements: (state) => {
      const list = [...state.movements]
      return list.sort((a, b) => new Date(b.date) - new Date(a.date))
    },
    stockOf: (state) => (id) => state.items.find((i) => i.id === id)?.stock || 0,

    sortedItems: (state) => {
      const list = [...state.items]
      switch (state.sort.items) {
        case 'name-desc': return list.sort((a, b) => a.name.localeCompare(b.name) * -1)
        case 'price-asc': return list.sort((a, b) => a.price - b.price)
        case 'price-desc': return list.sort((a, b) => b.price - a.price)
        case 'newest': return list.sort((a, b) => b.createdAt - a.createdAt)
        default: return list.sort((a, b) => a.name.localeCompare(b.name))
      }
    },
    sortedHistory: (state) => {
      const list = [...state.history]
      switch (state.sort.history) {
        case 'date-asc': return list.sort((a, b) => new Date(a.date) - new Date(b.date))
        case 'total-desc': return list.sort((a, b) => b.total - a.total)
        case 'total-asc': return list.sort((a, b) => a.total - b.total)
        default: return list.sort((a, b) => new Date(b.date) - new Date(a.date))
      }
    }
  },
  mutations: {
    ADD_CATEGORY (state, category) {
      state.categories.unshift({ id: uid(), createdAt: Date.now(), ...category })
    },
    UPDATE_CATEGORY (state, category) {
      const i = state.categories.findIndex((c) => c.id === category.id)
      if (i !== -1) state.categories.splice(i, 1, { ...state.categories[i], ...category })
    },
    DELETE_CATEGORY (state, id) {
      state.categories = state.categories.filter((c) => c.id !== id)
      state.items = state.items.map((item) =>
        item.categoryId === id ? { ...item, categoryId: null } : item
      )
    },
    ADD_ITEM (state, item) {
      const created = { id: uid(), createdAt: Date.now(), ...item }
      state.items.unshift(created)
      if (created.stock > 0) {
        state.movements.unshift({
          id: uid(),
          itemId: created.id,
          itemName: created.name,
          type: 'in',
          qty: created.stock,
          note: 'Stok awal',
          stockAfter: created.stock,
          date: new Date().toISOString()
        })
      }
    },
    UPDATE_ITEM (state, item) {
      const i = state.items.findIndex((it) => it.id === item.id)
      if (i === -1) return
      const previous = state.items[i]
      state.items.splice(i, 1, { ...previous, ...item })
      const nextStock = Number(item.stock ?? previous.stock)
      const diff = nextStock - Number(previous.stock || 0)
      if (diff !== 0) {
        state.movements.unshift({
          id: uid(),
          itemId: previous.id,
          itemName: item.name || previous.name,
          type: diff > 0 ? 'in' : 'out',
          qty: Math.abs(diff),
          note: 'Penyesuaian data barang',
          stockAfter: nextStock,
          date: new Date().toISOString()
        })
      }
    },
    DELETE_ITEM (state, id) {
      state.items = state.items.filter((i) => i.id !== id)
      state.cart = state.cart.filter((line) => line.itemId !== id)
    },
    ADD_MOVEMENT (state, movement) {
      state.movements.unshift({ id: uid(), date: new Date().toISOString(), ...movement })
    },
    ADJUST_STOCK (state, { itemId, qty, type, note }) {
      const item = state.items.find((i) => i.id === itemId)
      if (!item) return
      const delta = type === 'in' ? Math.abs(qty) : -Math.abs(qty)
      item.stock = Math.max(0, (Number(item.stock) || 0) + delta)
      state.movements.unshift({
        id: uid(),
        itemId,
        itemName: item.name,
        type,
        qty: Math.abs(qty),
        note: note || (type === 'in' ? 'Stok masuk' : 'Stok keluar'),
        stockAfter: item.stock,
        date: new Date().toISOString()
      })
    },
    ADD_TO_CART (state, itemId) {
      const line = state.cart.find((l) => l.itemId === itemId)
      if (line) line.qty++
      else state.cart.push({ itemId, qty: 1 })
    },
    SET_QTY (state, { itemId, qty }) {
      const line = state.cart.find((l) => l.itemId === itemId)
      if (!line) return
      if (qty <= 0) state.cart = state.cart.filter((l) => l.itemId !== itemId)
      else line.qty = qty
    },
    REMOVE_FROM_CART (state, itemId) {
      state.cart = state.cart.filter((l) => l.itemId !== itemId)
    },
    CLEAR_CART (state) {
      state.cart = []
    },
    ADD_HISTORY (state, entry) {
      state.history.unshift({ id: uid(), ...entry })
    },
    DELETE_HISTORY (state, id) {
      state.history = state.history.filter((h) => h.id !== id)
    },
    CLEAR_HISTORY (state) {
      state.history = []
    },
    SET_THEME_COLOR (state, color) {
      state.themeColor = color
      applyThemeColor(color)
    },
    TOGGLE_SIDEBAR (state) {
      state.sidebarRail = !state.sidebarRail
    },
    SET_QRIS (state, payload) {
      state.qris = { ...state.qris, ...payload }
    },
    CLEAR_QRIS (state) {
      state.qris = { image: null, note: '' }
    },
    SET_CAPITAL (state, amount) {
      state.capital = Math.max(0, Number(amount) || 0)
      state.capitalUpdatedAt = new Date().toISOString()
    },
    SET_BUSINESS (state, payload) {
      state.business = { ...state.business, ...payload }
    },
    SET_THEME_MODE (state, mode) {
      state.themeMode = mode === 'dark' ? 'dark' : 'light'
      applyThemeMode(state.themeMode)
    },
    TOGGLE_THEME_MODE (state) {
      state.themeMode = state.themeMode === 'dark' ? 'light' : 'dark'
      applyThemeMode(state.themeMode)
    },
    SET_SORT (state, { key, value }) {
      state.sort[key] = value
    },
    SET_BACKED_UP (state) {
      state.backedUp = true
    },
    REPLACE_STATE (state, payload) {
      const fresh = { ...defaultState(), ...payload }
      Object.keys(fresh).forEach((key) => { state[key] = fresh[key] })
      applyThemeColor(fresh.themeColor)
    },
    CLEAR_ALL (state) {
      Object.assign(state, defaultState())
      applyThemeColor(defaultState().themeColor)
    }
  }
})

store.subscribe((mutation, state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    // storage full / unavailable — the app still works in memory
  }
})

if (store.state.themeColor) applyThemeColor(store.state.themeColor)
if (store.state.themeMode) applyThemeMode(store.state.themeMode)

export default store
