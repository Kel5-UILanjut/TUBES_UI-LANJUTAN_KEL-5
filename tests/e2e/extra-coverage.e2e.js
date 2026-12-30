import assert from 'node:assert/strict'
import { By, Key, until } from 'selenium-webdriver'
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

async function testActiveNavAriaCurrent(driver) {
  const routes = ['/', '/about', '/projects', '/contact']
  for (const path of routes) {
    await driver.get(`${BASE_URL}${path}`)
    await driver.wait(until.elementLocated(By.css('header nav a[aria-current="page"]')), TIMEOUT_MS)
    const activeLink = await driver.findElement(By.css('header nav a[aria-current="page"]'))
    const href = new URL(await activeLink.getAttribute('href'), BASE_URL).pathname
    assert.equal(href, path, `aria-current="page" harus berada di ${path}, ditemukan ${href}`)
  }
  return 'aria-current="page" dan highlight aktif valid di 4 rute utama'
}

async function testMobileHamburger360(driver) {
  await driver.manage().window().setRect({ width: 360, height: 780 })
  await driver.get(`${BASE_URL}/`)

  const hamburger = await driver.wait(
    until.elementLocated(By.css('header button[aria-controls="mobile-nav-menu"]')),
    TIMEOUT_MS
  )
  await driver.wait(until.elementIsVisible(hamburger), TIMEOUT_MS)
  await hamburger.click()

  const drawer = await driver.wait(until.elementLocated(By.css('#mobile-nav-menu')), TIMEOUT_MS)
  await driver.wait(until.elementIsVisible(drawer), TIMEOUT_MS)

  await driver.actions().sendKeys(Key.ESCAPE).perform()

  await driver.wait(async () => {
  const els = await driver.findElements(
    By.css('#mobile-nav-menu')
  )

  if (els.length === 0) return true

  return !(await els[0].isDisplayed())
}, TIMEOUT_MS)

  await hamburger.click()
  const drawer2 = await driver.wait(until.elementLocated(By.css('#mobile-nav-menu')), TIMEOUT_MS)
  const aboutLink = await drawer2.findElement(By.css('a[href="/about"]'))
  await aboutLink.click()

  await driver.wait(async () => {
    const url = await driver.getCurrentUrl()
    return new URL(url).pathname === '/about'
  }, TIMEOUT_MS)

  await driver.manage().window().setRect({ width: 1280, height: 900 })
  return 'Viewport 360px: hamburger, drawer, Esc, dan navigasi mobile berfungsi'
}

async function testFooterLinks(driver) {
  await driver.get(`${BASE_URL}/`)
  const footer = await driver.wait(until.elementLocated(By.css('footer')), TIMEOUT_MS)

  for (const path of ['/', '/about', '/projects', '/contact']) {
    const links = await footer.findElements(By.css(`a[href="${path}"]`))
    assert.ok(links.length > 0, `Footer harus memiliki link ke ${path}`)
  }

  const mailLinks = await footer.findElements(By.css('a[href^="mailto:"]'))
  assert.ok(mailLinks.length > 0, 'Footer harus memiliki tautan email mailto:')

  const ghLinks = await footer.findElements(By.css('a[href*="github.com"]'))
  assert.ok(ghLinks.length > 0, 'Footer harus memiliki tautan GitHub')

  return 'Footer memuat 4 link navigasi, email mailto:, GitHub, dan link Contact'
}

async function testHomeHighlightStoreClick(driver) {
  await driver.get(`${BASE_URL}/`)
  const card = await driver.wait(
    until.elementLocated(
      By.css('section[aria-labelledby="highlight-projects-heading"] a[href^="/projects/"]')
    ),
    20000
  )
  await driver.executeScript('arguments[0].scrollIntoView({ block: "center" });', card)
  await driver.sleep(150)
  const targetPath = new URL(await card.getAttribute('href'), BASE_URL).pathname
  await card.click()

  await driver.wait(async () => {
    const url = await driver.getCurrentUrl()
    return new URL(url).pathname === targetPath
  }, TIMEOUT_MS)

  return `Highlight Project termuat dari store dan klik menuju ${targetPath}`
}

async function testHomeErrorAndRetry(driver) {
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
    const alertBox = await driver.wait(
      until.elementLocated(By.css('section[aria-labelledby="highlight-projects-heading"] [role="alert"]')),
      TIMEOUT_MS
    )
    const retryBtn = await alertBox.findElement(By.css('button'))
    await driver.executeScript('arguments[0].scrollIntoView({ block: "center" });', retryBtn)
    await driver.sleep(150)
    await retryBtn.click()
    return 'Error state [role="alert"] tampil dan tombol Coba Lagi responsif'
  } finally {
    stopServer(errorServer)
  }
}

async function testProjectCardAvatars(driver) {
  await driver.get(`${BASE_URL}/projects`)
  await driver.wait(until.elementLocated(By.css('main a[href^="/projects/"]')), 20000)

  const avatars = await driver.findElements(By.css('main a[href^="/projects/"] [title^="Dikerjakan oleh "]'))
  assert.ok(avatars.length > 0, 'Avatar pembuat project harus tampil di pojok thumbnail ProjectCard')
  return `${avatars.length} ProjectCard menampilkan lingkaran avatar pembuat project`
}

async function runExtraCoverage() {
  let serverProcess = null
  let driver = null
  const results = []

  try {
    serverProcess = await ensureServer()
    console.log(`[E2E] Menjalankan suite Extra Coverage (${BROWSER}, headless=${HEADLESS})...`)
    driver = await createDriver()

    await runScenario(results, 'TC-003: Highlight menu aktif & aria-current="page"', () =>
      testActiveNavAriaCurrent(driver)
    )
    await runScenario(results, 'TC-004: Viewport 360px, hamburger, drawer, & Esc', () =>
      testMobileHamburger360(driver)
    )
    await runScenario(results, 'TC-005: Footer 4 navigasi, email, GitHub, & Contact', () =>
      testFooterLinks(driver)
    )
    await runScenario(results, 'TC-007: Highlight Project dari Pinia store dapat diklik', () =>
      testHomeHighlightStoreClick(driver)
    )
    await runScenario(results, 'TC-008: Kondisi error state & tombol Coba Lagi di Home', () =>
      testHomeErrorAndRetry(driver)
    )
    await runScenario(results, 'TC-015: Avatar pembuat project pada ProjectCard', () =>
      testProjectCardAvatars(driver)
    )

    printSummaryAndSetExitCode('Extra Coverage (TC-003, 004, 005, 007, 008, 015)', results)
  } finally {
    if (driver) {
      await driver.quit()
    }
    stopServer(serverProcess)
  }
}

runExtraCoverage().catch((err) => {
  console.error('[FAIL] Suite Extra Coverage gagal:', err.message)
  process.exitCode = 1
})
