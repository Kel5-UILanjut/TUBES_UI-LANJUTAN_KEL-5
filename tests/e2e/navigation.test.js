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

async function clickNavAndVerify(driver, linkText, expectedPath, expectedTitlePart) {
  const navLink = await driver.wait(
    until.elementLocated(By.xpath(`//header//nav//a[normalize-space()='${linkText}']`)),
    TIMEOUT_MS
  )
  await driver.wait(until.elementIsVisible(navLink), TIMEOUT_MS)
  await navLink.click()

  await driver.wait(async () => {
    const url = await driver.getCurrentUrl()
    return new URL(url).pathname === expectedPath
  }, TIMEOUT_MS)

  const heading = await driver.wait(until.elementLocated(By.css('main h1, main h2')), TIMEOUT_MS)
  await driver.wait(until.elementIsVisible(heading), TIMEOUT_MS)

  const title = await driver.getTitle()
  assert.ok(
    title.includes(expectedTitlePart),
    `Judul halaman untuk ${expectedPath} tidak sesuai: "${title}"`
  )
}

async function testNavbarNavigation(driver) {
  await driver.get(`${BASE_URL}/`)
  await driver.wait(until.elementLocated(By.css('#app header nav')), TIMEOUT_MS)

  await clickNavAndVerify(driver, 'About Team', '/about', 'About Team')
  await clickNavAndVerify(driver, 'Project Showcase', '/projects', 'Project Showcase')
  await clickNavAndVerify(driver, 'Contact', '/contact', 'Contact')
  await clickNavAndVerify(driver, 'Home', '/', 'Home')

  console.log('[PASS] Skenario 1: Navigasi Navbar antar halaman (Home -> About -> Projects -> Contact -> Home)')
}

async function testHomeContentAndCta(driver) {
  await driver.get(`${BASE_URL}/`)

  const heroHeading = await driver.wait(
    until.elementLocated(By.css('#home-hero-heading')),
    TIMEOUT_MS
  )
  await driver.wait(until.elementIsVisible(heroHeading), TIMEOUT_MS)
  const heroText = (await heroHeading.getText()).trim()
  assert.ok(heroText.includes('Kelompok 5'), `Hero heading tidak sesuai: "${heroText}"`)

  const focusCards = await driver.findElements(
    By.css('section[aria-labelledby="team-focus-heading"] article')
  )
  assert.equal(focusCards.length, 3, `Jumlah kartu fokus tim harus 3, ditemukan ${focusCards.length}`)

  const highlightSection = await driver.wait(
    until.elementLocated(By.css('section[aria-labelledby="highlight-projects-heading"]')),
    TIMEOUT_MS
  )
  await driver.wait(until.elementIsVisible(highlightSection), TIMEOUT_MS)

  const highlightContent = await driver.wait(
    until.elementLocated(
      By.css(
        'section[aria-labelledby="highlight-projects-heading"] [role="status"], section[aria-labelledby="highlight-projects-heading"] [role="alert"], section[aria-labelledby="highlight-projects-heading"] a[href^="/projects/"]'
      )
    ),
    TIMEOUT_MS
  )
  assert.ok(await highlightContent.isDisplayed(), 'Konten/state highlight project harus tampil')

  const ctaProjects = await driver.wait(
    until.elementLocated(By.css('section[aria-labelledby="home-hero-heading"] a[href="/projects"]')),
    TIMEOUT_MS
  )
  await ctaProjects.click()

  await driver.wait(async () => {
    const url = await driver.getCurrentUrl()
    return new URL(url).pathname === '/projects'
  }, TIMEOUT_MS)

  console.log('[PASS] Skenario 2: Konten Home (Hero, 3 Fokus Tim, Highlight Project) & CTA ke Showcase')
}

async function runNavigationTests() {
  let serverProcess = null
  let driver = null

  try {
    serverProcess = await ensureServer()
    console.log(`[E2E] Membuka browser (${BROWSER}, headless=${HEADLESS})...`)
    driver = await createDriver()

    await testNavbarNavigation(driver)
    await testHomeContentAndCta(driver)
  } finally {
    if (driver) {
      await driver.quit()
    }
    stopServer(serverProcess)
  }
}

runNavigationTests().catch((err) => {
  console.error('[FAIL] E2E navigasi gagal:', err.message)
  process.exitCode = 1
})
