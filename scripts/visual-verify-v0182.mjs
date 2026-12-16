import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = '/opt/cursor/artifacts/v0.18.2-screenshots'
const BASE = 'http://127.0.0.1:3232'
const WIDTHS = [320, 390, 1440]
const TR_SLUG = 'grafana-ai-olay-mudahalesi-devrimi'

function intersects(a, b) {
  return !(
    a.right <= b.left ||
    a.left >= b.right ||
    a.bottom <= b.top ||
    a.top >= b.bottom
  )
}

async function assertNoBackOverlap(page) {
  const back = await page.locator('.article-header-back').boundingBox()
  if (!back) return { ok: true, hits: [] }
  const hits = await page.evaluate((backBox) => {
    const chromeBottom =
      document.querySelector('.site-chrome')?.getBoundingClientRect().bottom ?? 0
    const sel =
      'main h1, main h2, main h3, main p, main li, .prose-terminal h2, .prose-terminal h3, .prose-terminal p, .loose-leaf-card h3, .loose-leaf-card p'
    const nodes = [...document.querySelectorAll(sel)]
    const out = []
    for (const el of nodes) {
      const r = el.getBoundingClientRect()
      if (r.width < 2 || r.height < 2 || r.top < chromeBottom - 1) continue
      const overlapX = Math.min(backBox.right, r.right) - Math.max(backBox.left, r.left)
      const overlapY = Math.min(backBox.bottom, r.bottom) - Math.max(backBox.top, r.top)
      if (overlapX > 2 && overlapY > 2) {
        out.push(el.textContent?.slice(0, 48) ?? el.tagName)
      }
    }
    return out
  }, back)
  return { ok: hits.length === 0, hits }
}

async function shot(page, name, opts = {}) {
  const { scrollY, waitMs = 400 } = opts
  if (scrollY != null) {
    await page.evaluate((y) => window.scrollTo(0, y), scrollY)
    await page.waitForTimeout(waitMs)
  } else {
    await page.waitForTimeout(waitMs)
  }
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1
  )
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false })
  return overflow
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const overlapIssues = []
  const overflowIssues = []

  const browser = await chromium.launch()

  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    await page.goto(`${BASE}/blog/${TR_SLUG}`, { waitUntil: 'networkidle' })

    const scrollMax = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight
    )
    const positions = [0, Math.floor(scrollMax * 0.45), scrollMax]

    for (const [i, y] of positions.entries()) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y)
      await page.waitForTimeout(350)
      const { ok, hits } = await assertNoBackOverlap(page)
      if (!ok) overlapIssues.push({ width, scroll: y, hits })
      await shot(page, `article-tr-scroll-${width}px-${i}`, { waitMs: 0 })
    }

    if (!(await shot(page, `article-tr-mid-${width}px`, { scrollY: scrollMax * 0.45 }))) {
      overflowIssues.push(`article@${width}`)
    }
    await page.close()
  }

  const home = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await home.goto(`${BASE}/`, { waitUntil: 'networkidle' })
  const blogY = await home.evaluate(() => {
    const el = document.querySelector('[data-fractal-level="2"]')
    return el ? el.getBoundingClientRect().top + window.scrollY - 20 : 1400
  })
  await shot(home, 'home-blog-section-1440px', { scrollY: blogY })
  await home.close()

  const flow = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await flow.goto(`${BASE}/blog`, { waitUntil: 'networkidle' })
  const tile = flow.locator('.blog-star-tile[data-blog-slug]').first()
  const slug = await tile.getAttribute('data-blog-slug')
  const box = await tile.boundingBox()
  if (box && slug) {
    await flow.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await flow.waitForURL(`**/blog/${slug}**`, { timeout: 12000 })
    await flow.waitForTimeout(400)

    await flow.locator('.article-header-back').click()
    await flow.waitForTimeout(160)
    await shot(flow, 'header-back-mid-390px', { waitMs: 0 })
    await flow.waitForURL('**/blog**', { timeout: 12000 })
    await flow.waitForTimeout(250)
    await shot(flow, 'header-back-end-390px', { waitMs: 0 })

    await flow.goto(`${BASE}/blog/${slug}`, { waitUntil: 'networkidle' })
    await flow.waitForTimeout(300)
    await flow.goBack()
    await flow.waitForTimeout(160)
    await shot(flow, 'browser-back-mid-390px', { waitMs: 0 })
    await flow.waitForURL('**/blog**', { timeout: 12000 })
    await flow.waitForTimeout(250)
    await shot(flow, 'browser-back-end-390px')
  }
  await flow.close()
  await browser.close()

  const report = { out: OUT, overlapIssues, overflowIssues }
  await writeFile(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
  if (overlapIssues.length || overflowIssues.length) process.exitCode = 1
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})