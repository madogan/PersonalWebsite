import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const OUT = '/opt/cursor/artifacts/desktop-layout-v0184'
const BASE = process.env.VERIFY_BASE_URL ?? 'http://127.0.0.1:3232'

const VIEWPORTS = [
  { width: 320, height: 720 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
]

async function scrollToAnchor(page, selector) {
  const y = await page.evaluate((sel) => {
    const el = document.querySelector(sel)
    if (!el) return 0
    const rect = el.getBoundingClientRect()
    const offset = 120
    return Math.max(0, rect.top + window.scrollY - offset)
  }, selector)
  await page.evaluate((yy) => window.scrollTo(0, yy), y)
  await page.waitForTimeout(500)
}

async function horizontalOverflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement
    return {
      ok: doc.scrollWidth <= doc.clientWidth + 1,
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
    }
  })
}

async function aboutPanelWidth(page) {
  return page.evaluate(() => {
    const outer = document.querySelector('.fractal-unfold-outer')
    const about = document.querySelector('#about')
    if (!outer || !about) return { ok: false, reason: 'missing-elements' }
    const outerW = outer.getBoundingClientRect().width
    const vw = window.innerWidth
    const ratio = outerW / vw
    return { outerW, vw, ratio, ok: ratio >= 0.5 }
  })
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const issues = []
  const browser = await chromium.launch()

  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: vp })
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })

    await page.screenshot({
      path: path.join(OUT, `home-${vp.width}px-hero.png`),
      fullPage: false,
    })

    await scrollToAnchor(page, '#about')
    await page.screenshot({
      path: path.join(OUT, `home-${vp.width}px-about.png`),
      fullPage: false,
    })

    await scrollToAnchor(page, '#blog')
    await page.screenshot({
      path: path.join(OUT, `home-${vp.width}px-blog.png`),
      fullPage: false,
    })

    await scrollToAnchor(page, '#certifications')
    await page.screenshot({
      path: path.join(OUT, `home-${vp.width}px-certs.png`),
      fullPage: false,
    })

    const overflow = await horizontalOverflow(page)
    if (!overflow.ok) {
      issues.push({ width: vp.width, kind: 'overflow', overflow })
    }

    if (vp.width >= 1440) {
      const aboutW = await aboutPanelWidth(page)
      if (!aboutW.ok) {
        issues.push({ width: vp.width, kind: 'about-width', aboutW })
      }
    }

    await page.close()
  }

  await browser.close()
  console.log(JSON.stringify({ out: OUT, issues }, null, 2))
  if (issues.length) process.exit(1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})