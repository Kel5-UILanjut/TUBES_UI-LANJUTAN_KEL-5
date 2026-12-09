import { spawn } from 'node:child_process'
import path from 'node:path'
import { Builder } from 'selenium-webdriver'
import chrome from 'selenium-webdriver/chrome.js'
import edge from 'selenium-webdriver/edge.js'

export const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5173'
export const BROWSER = (process.env.E2E_BROWSER || 'chrome').toLowerCase()
export const HEADLESS = process.env.E2E_HEADLESS !== 'false'
export const TIMEOUT_MS = 15000

async function isServerReachable(url) {
  try {
    const res = await fetch(url)
    return res.ok
  } catch {
    return false
  }
}

async function waitForServer(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (await isServerReachable(url)) {
      return
    }
    await new Promise((resolve) => setTimeout(resolve, 400))
  }
  throw new Error(`Dev server tidak merespons di ${url} dalam ${timeoutMs}ms`)
}

function startLocalViteServer({ port = 5173, extraEnv = {} } = {}) {
  const viteBin = path.resolve('node_modules/vite/bin/vite.js')
  return spawn(process.execPath, [viteBin, '--port', String(port), '--strictPort'], {
    stdio: 'ignore',
    detached: false,
    env: { ...process.env, ...extraEnv },
  })
}

export async function ensureServer({
  baseUrl = BASE_URL,
  port = 5173,
  extraEnv = {},
  forceNewServer = false,
} = {}) {
  const hasCustomEnv = Object.keys(extraEnv).length > 0
  if (forceNewServer || hasCustomEnv) {
    console.log(`[E2E] Menyalakan Vite sementara di ${baseUrl}...`)
    const serverProcess = startLocalViteServer({ port, extraEnv })
    await waitForServer(baseUrl)
    return serverProcess
  }

  const alreadyRunning = await isServerReachable(baseUrl)
  if (!alreadyRunning && !process.env.E2E_BASE_URL) {
    console.log(`[E2E] Server lokal belum berjalan, menyalakan Vite di ${baseUrl}...`)
    const serverProcess = startLocalViteServer({ port })
    await waitForServer(baseUrl)
    return serverProcess
  }
  if (!alreadyRunning) {
    throw new Error(`Target URL ${baseUrl} tidak dapat diakses`)
  }
  return null
}

export function stopServer(serverProcess) {
  if (serverProcess && !serverProcess.killed) {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(serverProcess.pid), '/f', '/t'], { stdio: 'ignore' })
    } else {
      serverProcess.kill('SIGTERM')
    }
  }
}

export async function createDriver() {
  if (BROWSER === 'edge') {
    const options = new edge.Options()
    if (HEADLESS) {
      options.addArguments('--headless=new', '--disable-gpu', '--window-size=1280,800')
    }
    return new Builder().forBrowser('MicrosoftEdge').setEdgeOptions(options).build()
  }

  const options = new chrome.Options()
  if (HEADLESS) {
    options.addArguments('--headless=new', '--disable-gpu', '--no-sandbox', '--window-size=1280,800')
  }
  return new Builder().forBrowser('chrome').setChromeOptions(options).build()
}

export async function runScenario(results, name, fn) {
  try {
    const detail = await fn()
    results.push({ name, passed: true, detail: detail || 'OK' })
    console.log(`[PASS] ${name}${detail ? ` — ${detail}` : ''}`)
  } catch (err) {
    results.push({ name, passed: false, detail: err.message })
    console.error(`[FAIL] ${name} — ${err.message}`)
  }
}

export function printSummaryAndSetExitCode(suiteName, results) {
  const passed = results.filter((r) => r.passed).length
  const failed = results.length - passed
  console.log(`\n[SUMMARY] ${suiteName}: ${passed}/${results.length} skenario pass, ${failed} fail`)
  if (failed > 0) {
    process.exitCode = 1
  }
}
