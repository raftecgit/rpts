import { test, expect } from '@playwright/test'

test.describe('RPTS - Simulator Workspace', () => {

  test('application health endpoint is available', async ({
    request
  }) => {

    const response = await request.get('/api/health')

    expect(response.ok()).toBeTruthy()

    const health = await response.json()

    expect(health.application).toBe('RPTS')

    expect(health.status).toBe('UP')

  })

  test('simulator workspace loads successfully', async ({
    page
  }) => {

    const response = await page.goto('/simulator')

    expect(response?.ok()).toBeTruthy()

    await expect(page).toHaveTitle(/RPTS|RAFTEC/i)

  })

  test('Three.js rendering canvas is available', async ({
    page
  }) => {

    await page.goto('/simulator')

    const canvas = page.locator('canvas').first()

    await expect(canvas).toBeVisible({
      timeout: 30_000
    })

    const dimensions = await canvas.boundingBox()

    expect(dimensions).not.toBeNull()

    expect(dimensions!.width).toBeGreaterThan(0)

    expect(dimensions!.height).toBeGreaterThan(0)

  })

})
