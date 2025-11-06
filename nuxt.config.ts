export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@pinia/nuxt',
    'vuetify-nuxt-module'
  ],
  vuetify: {
    moduleOptions: {
    },
    vuetifyOptions: {
      icons: {
        defaultSet: 'mdi',
      },
    }
  },
  css: [
    '@mdi/font/css/materialdesignicons.css'
  ],
  runtimeConfig: {
    tmdbApiKey: process.env.TMDB_API_KEY,

    public: {
      tmdbBaseUrl: 'https://api.themoviedb.org/3'
    }
  }
})
