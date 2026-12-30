import assert from 'node:assert/strict'
import { By, until } from 'selenium-webdriver'
import {
  BASE_URL,
  BROWSER,
  HEADLESS,
  TIMEOUT_MS,
  createDriver,
  ensureServer,
  printSummaryAndSetExitCode,
  runScenario,
  stopServer,
} from './helpers.js'

const ERROR_TEST_PORT = 5174
const ERROR_TEST_URL = `http://localhost:${ERROR_TEST_PORT}`

async function findActiveSearchInput(driver) {
  await driver.wait(
    until.elementLocated(By.css('main a[href^="/projects/"]')),
    TIMEOUT_MS
  )
  const input = await driver.wait(
    until.elementLocated(
      By.css('main input[type="search"]:not([disabled]), main input[type="text"]:not([disabled])')
    ),
    TIMEOUT_MS
  )
  await driver.wait(until.elementIsVisible(input), TIMEOUT_MS)
  return input
}

async function testSearchWithResults(driver) {
  await driver.get(`${BASE_URL}/projects`)
  await driver.wait(until.elementLocated(By.css('main')), TIMEOUT_MS)
  const searchInput = await findActiveSearchInput(driver)

  const cardsBefore = await driver.findElements(By.css('main a[href^="/projects/"]'))
  assert.ok(cardsBefore.length > 0, 'Tidak ada ProjectCard awal untuk diuji')

  const firstTitleEl = await cardsBefore[0].findElement(By.css('h3, h2'))
  const keyword = (await firstTitleEl.getText()).trim().split(/\s+/)[0]

  await searchInput.clear()
  await searchInput.sendKeys(keyword)
  await driver.sleep(300)

  const cardsAfter = await driver.findElements(By.css('main a[href^="/projects/"]'))
  assert.ok(cardsAfter.length > 0, `Pencarian "${keyword}" seharusnya menghasilkan minimal 1 kartu`)
  return `Kata kunci "${keyword}" menampilkan ${cardsAfter.length} hasil`
}

async function testSearchEmptyState(driver) {
  await driver.get(`${BASE_URL}/projects`)
  await driver.wait(until.elementLocated(By.css('main')), TIMEOUT_MS)
  const searchInput = await findActiveSearchInput(driver)

  await searchInput.clear()
  await searchInput.sendKeys('__tidak_ada_project_999__')
  await driver.sleep(300)

  const cardsAfter = await driver.findElements(By.css('main a[href^="/projects/"]'))
  assert.equal(cardsAfter.length, 0, 'Pencarian tanpa hasil harus menampilkan 0 ProjectCard')

  const emptyState = await driver.wait(
    until.elementLocated(By.css('main [role="status"]')),
    TIMEOUT_MS
  )
  assert.ok(await emptyState.isDisplayed(), 'Empty state harus tampil saat pencarian tidak cocok')
  return 'Empty state tampil saat hasil search kosong'
}

async function testCategoryFilterAndReset(driver) {
  await driver.get(`${BASE_URL}/projects`)
  await driver.wait(until.elementLocated(By.css('main')), TIMEOUT_MS)
  await findActiveSearchInput(driver)

  const selectFilters = await driver.findElements(By.css('main select:not([disabled])'))
  const buttonFilters = await driver.findElements(
    By.css('main button[data-category]:not([disabled]), main [aria-label*="kategori" i] button:not([disabled])')
  )

  assert.ok(
    selectFilters.length > 0 || buttonFilters.length > 0,
    'Filter kategori aktif tidak ditemukan di /projects (W3-RICO-02 belum ter-merge)'
  )

  if (selectFilters.length > 0) {
    const options = await selectFilters[0].findElements(By.css('option'))
    assert.ok(options.length > 1, 'Opsi kategori harus tersedia')
    await options[1].click()
  } else {
    await buttonFilters[buttonFilters.length - 1].click()
  }
  await driver.sleep(300)

  const resetButtons = await driver.findElements(
    By.xpath("//main//button[contains(translate(normalize-space(), 'RESET', 'reset'), 'reset')]")
  )
  assert.ok(resetButtons.length > 0, 'Tombol Reset filter tidak ditemukan')
  await resetButtons[0].click()
  await driver.sleep(300)

  const cardsAfterReset = await driver.findElements(By.css('main a[href^="/projects/"]'))
  assert.ok(cardsAfterReset.length > 0, 'Kartu project harus tampil kembali setelah Reset')
  return `Filter kategori dan Reset mengembalikan ${cardsAfterReset.length} kartu`
}

async function testSimulatedApiErrorState(driver) {
  let errorServer = null
  try {
    errorServer = await ensureServer({
      baseUrl: ERROR_TEST_URL,
      port: ERROR_TEST_PORT,
      forceNewServer: true,
      extraEnv: {
        VITE_API_BASE_URL: 'http://127.0.0.1:59999/api/v1',
      },
    })

    await driver.get(`${ERROR_TEST_URL}/`)
    const errorBox = await driver.wait(
      until.elementLocated(By.css('section[aria-labelledby="highlight-projects-heading"] [role="alert"]')),
      TIMEOUT_MS
    )
    await driver.wait(until.elementIsVisible(errorBox), TIMEOUT_MS)

    const errorText = (await errorBox.getText()).trim()
    assert.ok(errorText.length > 0, 'Pesan error StateMessage tidak boleh kosong')

    const retryBtn = await errorBox.findElement(By.css('button'))
    await driver.executeScript("arguments[0].scrollIntoView({ block: 'center' })", retryBtn)
    await driver.sleep(150)
    assert.ok(await retryBtn.isDisplayed(), 'Tombol Coba Lagi harus tampil pada error state')
    await retryBtn.click()

    return `Error state tampil ("${errorText.split('\n')[0]}") dan tombol Coba Lagi responsif`
  } finally {
    stopServer(errorServer)
  }
}

async function runSearchFilterStateTests() {
  let serverProcess = null
  let driver = null
  const results = []

  try {
    serverProcess = await ensureServer()
    console.log(
      `[E2E] Menjalankan suite Search, Filter & State (${BROWSER}, headless=${HEADLESS})...`
    )
    driver = await createDriver()

    await runScenario(results, 'TC-010a: Search di Showcase menampilkan hasil yang cocok', () =>
      testSearchWithResults(driver)
    )
    await runScenario(
      results,
      'TC-010b: Search tanpa hasil menampilkan empty state di Showcase',
      () => testSearchEmptyState(driver)
    )
    await runScenario(results, 'TC-010c: Filter kategori dan tombol Reset di Showcase', () =>
      testCategoryFilterAndReset(driver)
    )
    await runScenario(
      results,
      'TC-013: Simulasi error API (VITE_API_BASE_URL salah) menampilkan error state & Coba Lagi',
      () => testSimulatedApiErrorState(driver)
    )

    printSummaryAndSetExitCode('W3-FAIZ-02 Search, Filter & State', results)
  } finally {
    if (driver) {
      await driver.quit()
    }
    stopServer(serverProcess)
  }
}

runSearchFilterStateTests().catch((err) => {
  console.error('[FAIL] Suite E2E search/filter/state gagal:', err.message)
  process.exitCode = 1
})
