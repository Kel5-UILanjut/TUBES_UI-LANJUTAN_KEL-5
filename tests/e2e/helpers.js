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

function startLocalViteServer() {
  const viteBin = path.resolve('node_modules/vite/bin/vite.js')
  return spawn(process.execPath, [viteBin, '--port', '5173', '--strictPort'], {
    stdio: 'ignore',
    detached: false,
  })
}

export async function ensureServer() {
  const alreadyRunning = await isServerReachable(BASE_URL)
  if (!alreadyRunning && !process.env.E2E_BASE_URL) {
    console.log(`[E2E] Server lokal belum berjalan, menyalakan Vite di ${BASE_URL}...`)
    const serverProcess = startLocalViteServer()
    await waitForServer(BASE_URL)
    return serverProcess
  }
  if (!alreadyRunning) {
    throw new Error(`Target URL ${BASE_URL} tidak dapat diakses`)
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
