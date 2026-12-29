import { expect, test } from '@playwright/test'

const unit = 'Bakalanpule'
const unitPath = `/desa/${unit}`
const unitHeading = `Desa ${unit}`

test.describe('Direct desa requests', () => {
  test.use({ javaScriptEnabled: false })

  test('serves generated desa HTML with JavaScript disabled', async ({ page }) => {
    const response = await page.goto(unitPath)
    expect(response?.status(), `Expected generated HTML for ${unitPath}`).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(unitHeading)
  })

  test('returns 404 for an unknown desa', async ({ request }) => {
    const response = await request.get('/desa/does-not-exist')
    expect(response.status()).toBe(404)
  })
})

test('opens a desa from its home page link', async ({ page }) => {
  await page.goto('/')
  await page.locator('#desa').getByRole('link').filter({ hasText: unit }).click()

  await expect(page).toHaveURL(unitPath)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(unitHeading)
})
