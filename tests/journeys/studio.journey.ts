import { expect } from '@playwright/test'
import { SIZES, test, watchForTrouble } from './page.ts'

for (const size of SIZES)
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height } })
    test('Studio is a preview, compares with the free kit, and its closed list takes nothing', async ({
      page,
    }) => {
      const trouble = watchForTrouble(page)
      const sent: string[] = []
      page.on('request', (request) => {
        if (request.method() !== 'GET') sent.push(request.url())
      })
      await page.goto('/studio/')
      await expect(page.getByText("This is a design preview. Studio isn't out yet.")).toBeVisible()
      await page.getByRole('link', { name: 'Free kit vs Studio' }).first().click()
      await expect(page.locator('#matrix')).toBeFocused()
      await expect(page.locator('.matrix tbody tr').first()).toBeVisible()
      await page.getByRole('link', { name: 'About the waitlist' }).click()
      const list = page.locator('#waitlist')
      await expect(list).toBeFocused()
      await expect(list.getByLabel('Your email')).toBeDisabled()
      await expect(list.getByRole('button', { name: 'Not open yet' })).toBeDisabled()
      await expect(list.getByText('This form is switched off, so nothing is sent or saved.')).toBeVisible()
      expect(sent).toEqual([])
      expect(trouble()).toEqual([])
    })
  })
