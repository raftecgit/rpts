import { defineConfig, devices } from '@playwright/test'

export default defineConfig({

  testDir: './tests/e2e',

  fullyParallel: false,

  forbidOnly: Boolean(process.env.CI),

  retries: process.env.CI ? 2 : 0,

  workers: 1,

  timeout: 60_000,

  expect: {
    timeout: 15_000
  },

  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],

  use: {

    baseURL:
      process.env.RPTS_TEST_URL ||
      'http://127.0.0.1:3200',

    viewport: {
      width: 1600,
      height: 1000
    },

    trace: 'retain-on-failure',

    screenshot: 'only-on-failure',

    video: 'retain-on-failure'

  },

  projects: [

    {
      name: 'chromium',

      use: {
        ...devices['Desktop Chrome'],

        viewport: {
          width: 1600,
          height: 1000
        }
      }
    }

  ]

})
