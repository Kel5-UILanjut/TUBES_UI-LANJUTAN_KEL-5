
import { spawnSync } from 'node:child_process'

const testFiles = [
  'tests/e2e/smoke.home.test.js',
  'tests/e2e/navigation.test.js',
  'tests/e2e/main-flow.e2e.js',
  'tests/e2e/search-filter-state.e2e.js',
  'tests/e2e/extra-coverage.e2e.js',
]

let passed = 0
let failed = 0

console.log('\n====================================')
console.log('       FULL E2E TEST EXECUTION')
console.log('====================================\n')

for (const file of testFiles) {
  console.log(`\n>>> Menjalankan: ${file}\n`)

  const result = spawnSync(
    process.execPath,
    [file],
    { stdio: 'inherit' }
  )

  if (result.status === 0) {
    passed++
    console.log(`\n[PASS] ${file}`)
  } else {
    failed++
    console.log(`\n[FAIL] ${file}`)
    
    if (result.error) {
      console.error(result.error)
    }
  }
}

console.log('\n====================================')
console.log('          E2E TEST SUMMARY')
console.log('====================================')
console.log(`Total Suite : ${testFiles.length}`)
console.log(`Passed      : ${passed}`)
console.log(`Failed      : ${failed}`)
console.log('====================================\n')

if (failed > 0) {
  process.exitCode = 1
} else {
  console.log('ALL E2E TEST SUITES PASSED!')
}
