import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

export default defineConfig({

  plugins: [
    vue()
  ],

  resolve: {
    alias: {
      '~': fileURLToPath(
        new URL('./app', import.meta.url)
      ),
      '@': fileURLToPath(
        new URL('./app', import.meta.url)
      ),
      '~~': fileURLToPath(
        new URL('./', import.meta.url)
      ),
      '@@': fileURLToPath(
        new URL('./', import.meta.url)
      )
    }
  },

  test: {

    environment: 'node',

    include: [
      'tests/unit/**/*.test.ts',
      'tests/integration/**/*.test.ts'
    ],

    globals: false,

    clearMocks: true,

    restoreMocks: true,

    coverage: {

      provider: 'v8',

      reporter: [
        'text',
        'html',
        'json-summary',
        'lcov'
      ],

      reportsDirectory: './coverage',

      include: [
        'models/**/*.ts',
        'engine/**/*.ts',
        'app/stores/**/*.ts',
        'app/composables/**/*.ts',
        'app/components/simulator/**/*.vue'
      ],

      exclude: [
        '**/index.ts',
        '**/*.d.ts',
        '**/types/**'
      ]

    }

  }

})
