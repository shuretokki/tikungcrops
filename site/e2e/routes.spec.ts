import { expect, test } from '@playwright/test'

const routes = ['/', '/kalender', '/perbandingan', '/faq', '/tentang']
const viewportWidthsPx = [1440, 390]

for (const route of routes) {
  for (const width of viewportWidthsPx) {
    test(`${route} renders at ${width}px`, async ({ page }) => {
      const errors: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      page.on('pageerror', (error) => {
        errors.push(error.message)
      })

      await page.setViewportSize({ width, height: 900 })
      const response = await page.goto(route)
      expect(response?.status()).toBe(200)
      await expect(page.locator('h1')).toHaveCount(1)

      const overflowPx = await page.evaluate(async () => {
        await document.fonts.ready
        const { scrollWidth, clientWidth } = document.documentElement
        return scrollWidth - clientWidth
      })
      expect(overflowPx).toBeLessThanOrEqual(0)
      expect(errors).toEqual([])
    })
  }
}
