import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'

const OUT = '/opt/cursor/artifacts/v0.18.15-qa'
const BASE = process.env.BASE_URL || 'http://127.0.0.1:3000'
const POSTS = [
  'enterprise-agentic-ai-reference-architecture',
  'ebpf-opentelemetry-shadow-mode',
]
const WIDTHS = [1440, 390]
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

async function measureOverlayLabels(page) {
  return page.evaluate(() => {
    const host = document.querySelector('[data-render-width]')
    const vp = host?.closest('.overflow-hidden')
    const scaleMatch =
      host?.parentElement?.style.transform?.match(/scale\(([\d.]+)\)/)
    const scale = scaleMatch ? Number(scaleMatch[1]) : 1
    const sizes = []
    host?.querySelectorAll('svg text').forEach((el) => {
      const fs = window.getComputedStyle(el).fontSize
      const px = Number.parseFloat(fs) || 0
      if (px > 0) sizes.push(px * scale)
    })
    host?.querySelectorAll('foreignObject span, foreignObject p').forEach((el) => {
      const fs = window.getComputedStyle(el).fontSize
      const px = Number.parseFloat(fs) || 0
      if (px > 0) sizes.push(px * scale)
    })
    const docW = document.documentElement.clientWidth
    return {
      scale,
      renderWidth: host?.dataset.renderWidth,
      minLabelPx: sizes.length ? Math.min(...sizes) : null,
      maxLabelPx: sizes.length ? Math.max(...sizes) : null,
      horizontalOverflow: document.documentElement.scrollWidth > docW + 1,
      consoleErrors: [],
    }
  })
}

async function shotOverlays(slug, width, theme) {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  const consoleErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })

  await page.setViewportSize({ width, height: 900 })
  await page.goto(`${BASE}/blog/${slug}`, {
    waitUntil: 'networkidle',
    timeout: 120000,
  })
  await applyTheme(page, theme)
  await page.reload({ waitUntil: 'networkidle' })

  const buttons = page.locator('[aria-label="Enlarge diagram to fullscreen"]')
  const count = await buttons.count()
  for (let i = 0; i < count; i++) {
    const btn = buttons.nth(i)
    await btn.scrollIntoViewIfNeeded()
    await btn.click()
    await page.getByRole('dialog', { name: 'Enlarged diagram' }).waitFor()
    await page.waitForTimeout(1200)
    const metrics = await measureOverlayLabels(page)
    metrics.consoleErrors = consoleErrors.slice()
    const file = `overlay-${slug}-d${i}-${width}px-${theme}.png`
    await page.screenshot({ path: join(OUT, file) })
    report.push({
      type: 'overlay',
      slug,
      diagramIndex: i,
      width,
      theme,
      file,
      ...metrics,
    })
    await page.keyboard.press('Escape')
    await page.waitForTimeout(400)
  }

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
  )
  report.push({ type: 'page-overflow', slug, width, theme, horizontalOverflow: overflow })
  await browser.close()
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch()
  const page = await browser.newPage()
  for (const [label, url] of [
    ['after', BASE],
    ['before', 'https://muhammedalidogan.com'],
  ]) {
    for (const theme of ['dark', 'light']) {
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 820 })
        await page.goto(`${url}/`, { waitUntil: 'networkidle', timeout: 120000 })
        await applyTheme(page, theme)
        await page.reload({ waitUntil: 'networkidle' })
        await page.waitForTimeout(1800)
        const cx = Math.floor(width * 0.52)
        const cy = Math.floor(820 * (width < 520 ? 0.28 : 0.46))
        const clip = {
          x: Math.max(0, cx - 140),
          y: Math.max(0, cy - 140),
          width: Math.min(width, 280),
          height: 280,
        }
        const file = `home-large-star-${label}-${width}px-${theme}.png`
        await page.screenshot({ path: join(OUT, file), clip })
        report.push({ type: 'star-crop', label, width, theme, file, clip })
      }
    }
  }
  await browser.close()

  for (const slug of POSTS) {
    for (const width of WIDTHS) {
      await shotOverlays(slug, width, 'dark')
    }
  }

  await writeFile(join(OUT, 'measurements.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report.filter((r) => r.minLabelPx != null || r.type === 'star-crop'), null, 2))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})