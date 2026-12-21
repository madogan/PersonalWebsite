import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const OUT = '/opt/cursor/artifacts/home-scroll-fix'
const BASE = process.env.VERIFY_BASE_URL ?? 'http://127.0.0.1:3232'
const WIDTHS = [
  { width: 320, height: 720 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
]

async function canvasHasStarPixels(page) {
  return page.evaluate(() => {
    const canvas = document.querySelector('.fractal-star-canvas canvas')
    if (!canvas) return { ok: false, reason: 'no-canvas' }
    const ctx = canvas.getContext('2d')
    if (!ctx) return { ok: false, reason: 'no-ctx' }
    const { width, height } = canvas
    if (width < 8 || height < 8) return { ok: false, reason: 'tiny' }
    const sample = ctx.getImageData(
      Math.floor(width * 0.35),
      Math.floor(height * 0.2),
      Math.floor(width * 0.3),
      Math.floor(height * 0.35)
    ).data
    let bright = 0
    for (let i = 0; i < sample.length; i += 4) {
      const a = sample[i + 3]
      const lum = sample[i] + sample[i + 1] + sample[i + 2]
      if (a > 8 && lum > 40) bright++
    }
    return { ok: bright > 12, bright }
  })
}

async function lastCertOpacity(page) {
  return page.evaluate(() => {
    const items = [...document.querySelectorAll('#certifications .fractal-sub-star-item')]
    const last = items[items.length - 1]
    if (!last) return { ok: false, reason: 'no-cert-item' }
    const opacity = parseFloat(getComputedStyle(last).opacity || '1')
    return { ok: opacity >= 0.92, opacity }
  })
}

async function shot(page, file, scrollY) {
  await page.evaluate((y) => window.scrollTo(0, y), scrollY)
  await page.waitForTimeout(450)
  await page.screenshot({ path: path.join(OUT, file), fullPage: false })
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const issues = []
  const browser = await chromium.launch()

  for (const vp of WIDTHS) {
    const page = await browser.newPage({ viewport: vp })
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
    const scrollMax = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight
    )
    const positions = [
      { name: 'top', y: 0 },
      { name: 'mid', y: Math.floor(scrollMax * 0.38) },
      { name: 'lower', y: Math.floor(scrollMax * 0.72) },
      { name: 'bottom', y: scrollMax },
    ]

    for (const pos of positions) {
      await shot(page, `home-${vp.width}px-${pos.name}.png`, pos.y)
      const star = await canvasHasStarPixels(page)
      if (!star.ok) issues.push({ width: vp.width, pos: pos.name, kind: 'star', star })
      if (pos.name === 'bottom') {
        const cert = await lastCertOpacity(page)
        if (!cert.ok) issues.push({ width: vp.width, kind: 'cert-opacity', cert })
      }
    }
    await page.close()
  }

  await browser.close()
  console.log(JSON.stringify({ out: OUT, issues }, null, 2))
  if (issues.length) process.exit(1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})