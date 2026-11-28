const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  pwa: {
    name: 'CASHY Point Of Sales',
    shortName: 'CASHY',
    description: 'free cashier app — aplikasi kasir point of sales',
    themeColor: '#1f2033',
    msTileColor: '#1f2033',
    appleMobileWebAppCapable: 'yes',
    appleMobileWebAppStatusBarStyle: 'black-translucent'
  }
})
