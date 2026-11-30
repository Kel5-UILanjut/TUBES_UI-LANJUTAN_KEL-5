import assert from 'node:assert/strict'
import { By, until } from 'selenium-webdriver'
import {
  BASE_URL,
  BROWSER,
  HEADLESS,
  TIMEOUT_MS,
  createDriver,
  ensureServer,
  stopServer,
} from './helpers.js'

async function runSmokeTest() {
  let serverProcess = null
  let driver = null

  try {
    serverProcess = await ensureServer()
    console.log(`[E2E] Membuka browser (${BROWSER}, headless=${HEADLESS})...`)
    driver = await createDriver()

    // Skenario TC-001: Halaman Home terbuka dan konten utama tampil
    await driver.get(`${BASE_URL}/`)

    const appRoot = await driver.wait(until.elementLocated(By.css('#app main')), TIMEOUT_MS)
    await driver.wait(until.elementIsVisible(appRoot), TIMEOUT_MS)

    const heading = await driver.wait(until.elementLocated(By.css('main h1, main h2')), TIMEOUT_MS)
    await driver.wait(until.elementIsVisible(heading), TIMEOUT_MS)

    const title = await driver.getTitle()
    const currentUrl = await driver.getCurrentUrl()
    const headingText = (await heading.getText()).trim()

    assert.ok(
      title.includes('Home') || title.includes('Team Portfolio'),
      `Judul halaman tidak sesuai: "${title}"`
    )
    assert.ok(currentUrl.startsWith(BASE_URL), `URL tidak sesuai: "${currentUrl}"`)
    assert.ok(headingText.length > 0, 'Heading halaman Home tidak boleh kosong')

    console.log('[PASS] Smoke test "Home terbuka" berhasil')
    console.log(`       URL     : ${currentUrl}`)
    console.log(`       Title   : ${title}`)
    console.log(`       Heading : ${headingText}`)
  } finally {
    if (driver) {
      await driver.quit()
    }
    stopServer(serverProcess)
  }
}

runSmokeTest().catch((err) => {
  console.error('[FAIL] Smoke test gagal:', err.message)
  process.exitCode = 1
})
