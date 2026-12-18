import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({

  ssr: false,

  devtools: {
    enabled: true
  },

  modules: [
    '@pinia/nuxt'
  ],

  css: [
    '~/assets/css/main.css'
  ],

  vite: {
    plugins: [
      tailwindcss()
    ]
  },

  devServer: {
    host: '0.0.0.0',
    port: 3000
  },

  nitro: {
    preset: 'node-server'
  },

  runtimeConfig: {
    public: {
      appName: 'RAFTEC Port Terminal Simulator',
      appVersion: '0.1.0'
    }
  },

  app: {
    head: {
      title: 'RPTS | RAFTEC Port Terminal Simulator',
      meta: [
        {
          name: 'description',
          content: 'RAFTEC Port Terminal Simulation Platform'
        }
      ]
    }
  }

})
