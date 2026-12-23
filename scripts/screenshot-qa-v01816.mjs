import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'

const OUT = '/opt/cursor/artifacts/v0.18.16-qa'
const AFTER = process.env.AFTER_URL || 'http://127.0.0.1:3000'
const BEFORE = process.env.BEFORE_URL || 'https://muhammedalidogan.com'
const CROP = 300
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

function goldCornerClip(width, height) {
  const narrow = width < 520
  const sr = Math.min(width, height) * (narrow ? (width < 400 ? 0.58 : 0.54) : 0.44)
  const cx = width / 2 + (narrow ? 0 : 32)
  const cy = height * (narrow ? 0.28 : 0.48)
  const rs = sr
  const rot = -Math.PI / 2
  let bestX = cx
  let bestY = cy
  let bestScore = -Infinity
  for (let k = 0; k < 8; k++) {
    const a = rot + (k * Math.PI) / 4
    const x = cx + Math.cos(a) * rs
    const y = cy + Math.sin(a) * rs
    const score = x * 0.85 - y * 0.35
    if (score > bestScore) {
      bestScore = score
      bestX = x
      bestY = y
    }
  }
  const half = CROP / 2
  return {
    x: Math.max(0, Math.min(width - CROP, Math.round(bestX - half))),
    y: Math.max(0, Math.min(height - CROP, Math.round(bestY - half))),
    width: CROP,
    height: CROP,
    center: { x: bestX, y: bestY },
  }
}

async function shotGoldCorner(browser, label, baseUrl, width, theme) {
  const context = await browser.newContext({ deviceScaleFactor: 2 })
  const page = await context.newPage()
  const vh = width < 520 ? 820 : 820
  await page.setViewportSize({ width, height: vh })
  await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle', timeout: 120000 })
  await applyTheme(page, theme)
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForTimeout(2000)
  const clip = goldCornerClip(width, vh)
  const file = `gold-corner-star-${label}-${width}px-${theme}-2x.png`
  await page.screenshot({ path: join(OUT, file), clip })
  report.push({ type: 'gold-corner-crop', label, width, theme, file, clip })
  await context.close()
}

async function shotMobileOverlayFitAll(browser, baseUrl) {
  const context = await browser.newContext({ deviceScaleFactor: 2 })
  const page = await context.newPage()
  const consoleErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${baseUrl}/blog/enterprise-agentic-ai-reference-architecture`, {
    waitUntil: 'networkidle',
    timeout: 120000,
  })
  await applyTheme(page, 'dark')
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForFunction(
    () =>
      document.querySelector('[aria-label="Enlarge diagram to fullscreen"]') !== null,
    { timeout: 120000 }
  )
  const btn = page.locator('[aria-label="Enlarge diagram to fullscreen"]').first()
  await btn.click()
  await page.getByRole('dialog', { name: 'Enlarged diagram' }).waitFor()
  await page.waitForTimeout(1000)
  const fitVisibleBefore = await page.getByRole('button', { name: 'Fit all' }).isVisible()
  await page.screenshot({
    path: join(OUT, 'mermaid-mobile-overlay-before-fit-all-390-2x.png'),
    fullPage: false,
  })
  await page.getByRole('button', { name: 'Fit all' }).click()
  await page.waitForTimeout(600)
  await page.screenshot({
    path: join(OUT, 'mermaid-mobile-overlay-after-fit-all-390-2x.png'),
    fullPage: false,
  })
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  )
  report.push({
    type: 'mobile-overlay-fit-all',
    fitAllVisible: fitVisibleBefore,
    horizontalOverflow: overflow,
    consoleErrors,
  })
  await context.close()
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch()
  for (const [label, url] of [
    ['after', AFTER],
    ['before', BEFORE],
  ]) {
    await shotGoldCorner(browser, label, url, 1440, 'dark')
    await shotGoldCorner(browser, label, url, 1440, 'light')
    await shotGoldCorner(browser, label, url, 390, 'dark')
  }
  await shotMobileOverlayFitAll(browser, AFTER)
  await browser.close()
  await writeFile(join(OUT, 'measurements.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})