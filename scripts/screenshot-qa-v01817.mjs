import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { execSync } from 'node:child_process'

const OUT = '/opt/cursor/artifacts/v0.18.17-qa'
const SIZE = 250
const SCALE = 3
const TARGETS = [
  { width: 1440, theme: 'dark', cx: 325, cy: 137 },
  { width: 1440, theme: 'light', cx: 325, cy: 137 },
  { width: 390, theme: 'dark', cx: 230, cy: 80 },
]

const URLS = {
  v01817: process.env.AFTER_URL || 'http://127.0.0.1:3000',
  v01816: process.env.V016_URL || 'https://muhammedalidogan.com',
  v01815: process.env.V015_URL || 'http://127.0.0.1:3002',
}

const report = []

async function applyTheme(page, theme) {
  await page.emulateMedia({ colorScheme: theme })
  await page.evaluate((t) => {
    document.documentElement.classList.toggle('dark', t === 'dark')
    try {
      localStorage.setItem('neon-girih-theme', t)
    } catch {
      /* ignore */
    }
  }, theme)
}

function clipAround(cx, cy, width, height) {
  const half = SIZE / 2
  return {
    x: Math.max(0, Math.min(width - SIZE, Math.round(cx - half))),
    y: Math.max(0, Math.min(height - SIZE, Math.round(cy - half))),
    width: SIZE,
    height: SIZE,
  }
}

async function cropStar(browser, label, baseUrl, target) {
  const context = await browser.newContext({ deviceScaleFactor: SCALE })
  const page = await context.newPage()
  const vh = 820
  const consoleErrors = []
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text())
  })
  await page.setViewportSize({ width: target.width, height: vh })
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle', timeout: 120000 })
  await applyTheme(page, target.theme)
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(2000)
  const clip = clipAround(target.cx, target.cy, target.width, vh)
  const file = `gold-corner-${label}-${target.width}px-${target.theme}-3x.png`
  await page.screenshot({ path: join(OUT, file), clip })
  report.push({
    type: 'crop',
    version: label,
    ...target,
    file,
    clip,
    consoleErrors,
  })
  await context.close()
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch()
  for (const t of TARGETS) {
    for (const [label, url] of Object.entries(URLS)) {
      try {
        await cropStar(browser, label, url, t)
      } catch (e) {
        report.push({ type: 'crop-error', version: label, error: String(e), ...t })
      }
    }
  }
  await browser.close()

  for (const t of TARGETS) {
    const key = `${t.width}-${t.theme}`
    const files = ['v01815', 'v01816', 'v01817'].map(
      (v) => join(OUT, `gold-corner-${v}-${t.width}px-${t.theme}-3x.png`)
    )
    try {
      execSync(
        `convert ${files.map((f) => `"${f}"`).join(' ')} +append "${join(OUT, `compare-${key}-3x.png`)}"`,
        { stdio: 'ignore' }
      )
      report.push({ type: 'compare-strip', key, file: `compare-${key}-3x.png` })
    } catch {
      /* imagemagick optional */
    }
  }

  await writeFile(join(OUT, 'measurements.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report.filter((r) => r.type === 'crop'), null, 2))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})