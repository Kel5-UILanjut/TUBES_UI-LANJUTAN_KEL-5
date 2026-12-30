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

async function scrollAndClick(driver, element) {
  await driver.executeScript(
    'arguments[0].scrollIntoView({ behavior: "instant", block: "center" });',
    element
  )
  await driver.wait(until.elementIsVisible(element), TIMEOUT_MS)
  await element.click()
}

async function waitForPathname(driver, expectedPath) {
  await driver.wait(async () => {
    const url = await driver.getCurrentUrl()
    return new URL(url).pathname === expectedPath
  }, TIMEOUT_MS)
}

async function testHomeToShowcaseGrid(driver) {
  await driver.get(`${BASE_URL}/`)
  const ctaProjects = await driver.wait(
    until.elementLocated(By.css('section[aria-labelledby="home-hero-heading"] a[href="/projects"]')),
    TIMEOUT_MS
  )
  await ctaProjects.click()
  await waitForPathname(driver, '/projects')

  // Tunggu render kartu ProjectCard pada halaman Showcase
  await driver.wait(until.elementLocated(By.css('main a[href^="/projects/"]')), TIMEOUT_MS)
  const showcaseCards = await driver.findElements(By.css('main a[href^="/projects/"]'))
  assert.ok(
    showcaseCards.length > 0,
    'Belum ada ProjectCard di /projects (W3-RICO-01 belum ter-merge / masih placeholder)'
  )

  return `${showcaseCards.length} kartu project tampil di /projects`
}

async function loadHomeHighlightCard(driver) {
  const highlightSelector = 'section[aria-labelledby="highlight-projects-heading"]'
  const cardSelector = `${highlightSelector} a[href^="/projects/"]`
  const alertSelector = `${highlightSelector} [role="alert"]`

  for (let attempt = 1; attempt <= 2; attempt++) {
    await driver.wait(
      until.elementLocated(By.css(`${cardSelector}, ${alertSelector}`)),
      20000
    )
    const cards = await driver.findElements(By.css(cardSelector))
    if (cards.length > 0) {
      return cards[0]
    }
    const alerts = await driver.findElements(By.css(alertSelector))
    if (alerts.length > 0) {
      const alertText = (await alerts[0].getText()).trim()
      if (attempt === 1) {
        const retryBtn = await alerts[0].findElement(By.css('button'))
        await scrollAndClick(driver, retryBtn)
        continue
      }
      throw new Error(`Highlight Project gagal dimuat dari API: ${alertText.replace(/\s+/g, ' ')}`)
    }
  }
  throw new Error('Highlight Project tidak menampilkan kartu maupun error state')
}

async function testDetailAndBackNavigation(driver) {
  await driver.get(`${BASE_URL}/`)

  // Tunggu Highlight Project termuat dari API pada HomeView (dengan 1x retry jika cold start)
  const highlightCard = await loadHomeHighlightCard(driver)
  await driver.wait(until.elementIsVisible(highlightCard), TIMEOUT_MS)
  const detailHref = await highlightCard.getAttribute('href')
  const detailPath = new URL(detailHref, BASE_URL).pathname

  await scrollAndClick(driver, highlightCard)
  await waitForPathname(driver, detailPath)

  // Verifikasi bagian informasi utama ProjectDetailView (W3-REY-01)
  const titleEl = await driver.wait(
    until.elementLocated(By.css('#project-detail-heading')),
    TIMEOUT_MS
  )
  await driver.wait(until.elementIsVisible(titleEl), TIMEOUT_MS)
  const projectTitle = (await titleEl.getText()).trim()
  assert.ok(projectTitle.length > 0, 'Judul project di ProjectDetailView kosong')

  const mainText = await driver.findElement(By.css('main')).getText()
  for (const sectionTitle of ['Latar Belakang', 'Tujuan Project', 'Fitur Utama', 'Kontribusi Pembuat']) {
    assert.ok(
      mainText.includes(sectionTitle),
      `Section "${sectionTitle}" tidak ditemukan pada ProjectDetailView`
    )
  }

  // Uji buka/tutup modal preview screenshot dengan tombol Esc (FR-07)
  const thumbButtons = await driver.findElements(
    By.css('button[aria-label^="Perbesar screenshot"]')
  )
  let modalTested = false
  if (thumbButtons.length > 0) {
    await scrollAndClick(driver, thumbButtons[0])
    const modal = await driver.wait(until.elementLocated(By.css('[role="dialog"]')), TIMEOUT_MS)
    await driver.wait(until.elementIsVisible(modal), TIMEOUT_MS)
    await driver.actions().sendKeys(Key.ESCAPE).perform()
    await driver.wait(async () => {
      const dialogs = await driver.findElements(By.css('[role="dialog"]'))
      return dialogs.length === 0
    }, TIMEOUT_MS)
    modalTested = true
  }

  // Navigasi kembali ke Showcase
  const backToShowcase = await driver.findElement(
    By.css('section.project-detail-view a[href="/projects"]')
  )
  await scrollAndClick(driver, backToShowcase)
  await waitForPathname(driver, '/projects')

  // Kembali ke Detail lalu uji tautan ke About Team
  await driver.get(`${BASE_URL}${detailPath}`)
  await driver.wait(until.elementLocated(By.css('#project-detail-heading')), TIMEOUT_MS)
  const toAbout = await driver.wait(
    until.elementLocated(By.css('section.project-detail-view a[href="/about"]')),
    TIMEOUT_MS
  )
  await scrollAndClick(driver, toAbout)
  await waitForPathname(driver, '/about')
  const aboutHeading = await driver.wait(until.elementLocated(By.css('#about-heading')), TIMEOUT_MS)
  await driver.wait(until.elementIsVisible(aboutHeading), TIMEOUT_MS)
  await driver.wait(async () => (await aboutHeading.getText()).trim().length > 0, TIMEOUT_MS)
  assert.ok((await aboutHeading.getText()).toLowerCase().includes('tim'))

  // Kembali ke Detail lalu uji tautan ke Contact
  await driver.get(`${BASE_URL}${detailPath}`)
  await driver.wait(until.elementLocated(By.css('#project-detail-heading')), TIMEOUT_MS)
  const toContact = await driver.wait(
    until.elementLocated(By.css('section.project-detail-view a[href="/contact"]')),
    TIMEOUT_MS
  )
  await scrollAndClick(driver, toContact)
  await waitForPathname(driver, '/contact')

  return `Detail "${projectTitle}" tampil lengkap, modal+Esc=${modalTested ? 'OK' : 'skip (0 screenshot)'}, navigasi kembali Showcase/About/Contact OK`
}

async function testContactPageForm(driver) {
  await driver.get(`${BASE_URL}/contact`)
  await driver.wait(until.elementLocated(By.css('main')), TIMEOUT_MS)

  const formInputs = await driver.findElements(By.css('main form input:not([disabled]), main form textarea:not([disabled])'))
  const submitButtons = await driver.findElements(By.css('main form button[type="submit"]'))

  assert.ok(
    formInputs.length >= 2 && submitButtons.length >= 1,
    'ContactForm interaktif belum tersedia di /contact (W3-ALDI-01 & W3-ALDI-02 belum ter-merge / masih placeholder)'
  )

  return `ContactForm ditemukan dengan ${formInputs.length} input aktif`
}

async function runMainFlowTests() {
  let serverProcess = null
  let driver = null
  const results = []

  try {
    serverProcess = await ensureServer()
    console.log(`[E2E] Menjalankan suite Alur Utama (${BROWSER}, headless=${HEADLESS})...`)
    driver = await createDriver()

    await runScenario(results, 'TC-009: Home -> Showcase menampilkan daftar ProjectCard', () =>
      testHomeToShowcaseGrid(driver)
    )
    await runScenario(
      results,
      'TC-011: Home -> Project Detail, modal screenshot + Esc, dan navigasi kembali (Showcase/About/Contact)',
      () => testDetailAndBackNavigation(driver)
    )
    await runScenario(results, 'TC-012: Halaman Contact menampilkan ContactForm aktif', () =>
      testContactPageForm(driver)
    )

    printSummaryAndSetExitCode('W3-FAIZ-01 Main Flow', results)
  } finally {
    if (driver) {
      await driver.quit()
    }
    stopServer(serverProcess)
  }
}

runMainFlowTests().catch((err) => {
  console.error('[FAIL] Suite E2E alur utama gagal:', err.message)
  process.exitCode = 1
})
