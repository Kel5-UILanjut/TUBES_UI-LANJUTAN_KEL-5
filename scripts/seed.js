import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = path.resolve(__dirname, '..')
const DATA_DIR = path.join(ROOT_DIR, 'docs', 'project-data')
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const ENV_PATH = path.join(ROOT_DIR, '.env')

const VALID_SKEMA = ['Programming', 'IT Governance', 'UI/UX']
const MAX_TOTAL_RECORDS = 100

/**
 * Membaca variabel dari file .env lokal jika belum tersedia di process.env
 * (kompatibel dengan Node 18+ tanpa membutuhkan flag --env-file atau dotenv).
 */
function loadEnvFile() {
  if (!fs.existsSync(ENV_PATH)) return

  const lines = fs.readFileSync(ENV_PATH, 'utf-8').split(/\r?\n/)
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue

    const eqIdx = line.indexOf('=')
    if (eqIdx === -1) continue

    const key = line.slice(0, eqIdx).trim()
    let value = line.slice(eqIdx + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }

    if (key && !(key in process.env)) {
      process.env[key] = value
    }
  }
}

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0
}

function isStringArray(val, { allowEmpty = false } = {}) {
  if (!Array.isArray(val)) return false
  if (!allowEmpty && val.length === 0) return false
  return val.every((item) => isNonEmptyString(item))
}

function publicFileExists(webPath) {
  if (!isNonEmptyString(webPath) || !webPath.startsWith('/')) return false
  const relativePath = webPath.replace(/^\/+/, '')
  const fullPath = path.join(PUBLIC_DIR, relativePath)
  return fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()
}

function validateEntry(fileName, data) {
  const errors = []

  if (!data || typeof data !== 'object') {
    return [`[${fileName}] Format root harus berupa objek JSON.`]
  }

  const { member, project } = data
  if (!member || typeof member !== 'object') {
    errors.push(`[${fileName}] Objek "member" wajib ada.`)
  } else {
    if ('id' in member) {
      errors.push(`[${fileName}] "member.id" tidak boleh ditulis di JSON (diisi otomatis oleh MockAPI).`)
    }

    for (const field of ['name', 'role', 'avatar', 'bio', 'github', 'linkedin', 'email']) {
      if (!isNonEmptyString(member[field])) {
        errors.push(`[${fileName}] "member.${field}" wajib berupa string tidak kosong.`)
      }
    }

    if (!VALID_SKEMA.includes(member.skema)) {
      errors.push(
        `[${fileName}] "member.skema" harus salah satu dari: ${VALID_SKEMA.join(', ')}.`
      )
    }

    if (!isStringArray(member.skills)) {
      errors.push(`[${fileName}] "member.skills" wajib berupa array string minimal 1 item.`)
    }

    if (isNonEmptyString(member.avatar) && !publicFileExists(member.avatar)) {
      errors.push(`[${fileName}] File avatar tidak ditemukan di public/: ${member.avatar}`)
    }
  }

  if (!project || typeof project !== 'object') {
    errors.push(`[${fileName}] Objek "project" wajib ada.`)
  } else {
    if ('id' in project || 'memberId' in project) {
      errors.push(
        `[${fileName}] "project.id" dan "project.memberId" tidak boleh ditulis di JSON.`
      )
    }

    for (const field of ['title', 'summary', 'category', 'background', 'goal']) {
      if (!isNonEmptyString(project[field])) {
        errors.push(`[${fileName}] "project.${field}" wajib berupa string tidak kosong.`)
      }
    }

    for (const optField of ['contribution', 'repoUrl', 'demoUrl']) {
      if (typeof project[optField] !== 'string') {
        errors.push(`[${fileName}] "project.${optField}" wajib bertipe string.`)
      }
    }

    if (!isStringArray(project.technologies)) {
      errors.push(`[${fileName}] "project.technologies" wajib berupa array string minimal 1 item.`)
    }

    if (!isStringArray(project.features)) {
      errors.push(`[${fileName}] "project.features" wajib berupa array string minimal 1 item.`)
    }

    if (!isStringArray(project.screenshots)) {
      errors.push(`[${fileName}] "project.screenshots" wajib berupa array string minimal 1 item.`)
    } else {
      for (const shot of project.screenshots) {
        if (!publicFileExists(shot)) {
          errors.push(`[${fileName}] File screenshot tidak ditemukan di public/: ${shot}`)
        }
      }
    }
  }

  return errors
}

function loadAndValidateAll() {
  if (!fs.existsSync(DATA_DIR)) {
    throw new Error(`Direktori data tidak ditemukan: ${DATA_DIR}`)
  }

  const jsonFiles = fs
    .readdirSync(DATA_DIR)
    .filter((name) => name.endsWith('.json'))
    .sort()

  if (jsonFiles.length === 0) {
    throw new Error('Tidak ada file *.json di docs/project-data/.')
  }

  const entries = []
  const allErrors = []

  for (const fileName of jsonFiles) {
    const fullPath = path.join(DATA_DIR, fileName)
    let parsed
    try {
      parsed = JSON.parse(fs.readFileSync(fullPath, 'utf-8'))
    } catch (err) {
      allErrors.push(`[${fileName}] Gagal parse JSON: ${err.message}`)
      continue
    }

    const errors = validateEntry(fileName, parsed)
    allErrors.push(...errors)
    entries.push({ key: path.basename(fileName, '.json'), fileName, data: parsed })
  }

  const totalRecords = entries.length * 2
  if (totalRecords >= MAX_TOTAL_RECORDS) {
    allErrors.push(
      `Total record (${totalRecords}) melebihi batas free plan MockAPI (< ${MAX_TOTAL_RECORDS}).`
    )
  }

  if (allErrors.length > 0) {
    const errorReport = allErrors.map((e) => `  - ${e}`).join('\n')
    throw new Error(`Validasi gagal (${allErrors.length} masalah):\n${errorReport}`)
  }

  return entries
}

async function requestJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  })

  if (!res.ok) {
    const bodyText = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status} ${res.statusText} pada ${options.method || 'GET'} ${url}: ${bodyText}`)
  }

  return res.json()
}

async function clearResource(baseUrl, resource) {
  const existing = await requestJson(`${baseUrl}/${resource}`)
  if (!Array.isArray(existing) || existing.length === 0) {
    console.log(`- /${resource}: sudah kosong (0 record).`)
    return
  }

  for (const item of existing) {
    await requestJson(`${baseUrl}/${resource}/${item.id}`, { method: 'DELETE' })
  }
  console.log(`- /${resource}: ${existing.length} record lama dihapus.`)
}

async function main() {
  const isDryRun = process.argv.includes('--dry-run')
  loadEnvFile()

  console.log('1. Membaca dan memvalidasi docs/project-data/*.json ...')
  const entries = loadAndValidateAll()
  console.log(`   Validasi lolos: ${entries.length} anggota & ${entries.length} project (${entries.length * 2} total record).`)

  if (isDryRun) {
    console.log('\nMode --dry-run aktif: tidak ada request yang dikirim ke MockAPI.')
    for (const entry of entries) {
      console.log(`   - ${entry.fileName}: ${entry.data.member.name} -> "${entry.data.project.title}"`)
    }
    return
  }

  const rawBaseUrl = process.env.VITE_API_BASE_URL || ''
  const baseUrl = rawBaseUrl.trim().replace(/\/+$/, '')
  if (!baseUrl) {
    throw new Error(
      'VITE_API_BASE_URL belum diset. Isi di file .env atau environment variable sebelum menjalankan seed.'
    )
  }

  console.log('\n2. Menghapus data lama di MockAPI (/projects lalu /members)...')
  await clearResource(baseUrl, 'projects')
  await clearResource(baseUrl, 'members')

  console.log('\n3. Mengunggah data members dan projects...')
  const summary = []

  for (const entry of entries) {
    const createdMember = await requestJson(`${baseUrl}/members`, {
      method: 'POST',
      body: JSON.stringify(entry.data.member),
    })

    const createdProject = await requestJson(`${baseUrl}/projects`, {
      method: 'POST',
      body: JSON.stringify({
        ...entry.data.project,
        memberId: createdMember.id,
      }),
    })

    summary.push({
      key: entry.key,
      memberId: createdMember.id,
      memberName: createdMember.name,
      projectId: createdProject.id,
      projectTitle: createdProject.title,
    })
  }

  console.log('\n4. Ringkasan Seed Berhasil:')
  console.log(`   Total members dibuat : ${summary.length}`)
  console.log(`   Total projects dibuat: ${summary.length}`)
  for (const row of summary) {
    console.log(
      `   - [${row.key}] memberId=${row.memberId} (${row.memberName}) -> projectId=${row.projectId} ("${row.projectTitle}")`
    )
  }
}

main().catch((err) => {
  console.error(`\n[SEED ERROR] ${err.message}`)
  process.exit(1)
})
