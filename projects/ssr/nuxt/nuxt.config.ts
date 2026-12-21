export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  // Global page headers: https://nuxt.com/docs/getting-started/seo-meta
  app: {
    head: {
      title: 'nuxt',
      htmlAttrs: {
        lang: 'en'
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '' },
        { name: 'format-detection', content: 'telephone=no' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    }
  }
})
