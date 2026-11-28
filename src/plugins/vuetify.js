import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

const BRAND = '#4257d9'

export const themeColors = [
  '#74c0fc',
  '#4dabf7',
  '#845ef7',
  '#d946a8',
  '#f06595',
  '#51cf66',
  '#94d82d',
  '#ff922b',
  '#868e96'
]

export function applyThemeColor (color) {
  document.documentElement.style.setProperty('--app-accent', color)
  try {
    vuetify.theme.themes.value.light.colors.primary = color
    vuetify.theme.themes.value.dark.colors.primary = color
  } catch (e) {
    // theme belum siap; CSS variable tetap berlaku
  }
}

export function applyThemeMode (mode) {
  try {
    vuetify.theme.change(mode === 'dark' ? 'dark' : 'light')
  } catch (e) {
    // theme belum siap
  }
}

const vuetify = createVuetify({
  components,
  directives,
  icons: {
    defaultSet: 'mdi'
  },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: BRAND,
          secondary: '#1f2033',
          success: '#2fb67a',
          info: '#4dabf7',
          warning: '#f59f00',
          error: '#ef5350',
          background: '#ffffff',
          surface: '#ffffff',
          'surface-variant': '#e9e9ee',
          'on-surface-variant': '#495057'
        }
      },
      dark: {
        dark: true,
        colors: {
          primary: BRAND,
          secondary: '#e6e6ee',
          success: '#51cf66',
          info: '#74c0fc',
          warning: '#ffd43b',
          error: '#ff6b6b',
          background: '#121218',
          surface: '#1e1e28',
          'surface-variant': '#2b2b38',
          'on-surface-variant': '#c7c7d1'
        }
      }
    }
  },
  defaults: {
    VBtn: {
      variant: 'flat',
      rounded: 'sm'
    },
    VCard: {
      rounded: 'lg'
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable',
      color: 'primary'
    }
  }
})

applyThemeColor(BRAND)

export default vuetify
