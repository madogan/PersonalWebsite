import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = '/opt/cursor/artifacts/v0.18.1-screenshots'
const BASE = 'http://127.0.0.1:3232'
const WIDTHS = [320, 390, 1440]
const TR_SLUG = 'grafana-ai-olay-mudahalesi-devrimi'
const EN_SLUG = 'why-ai-systems-fail-in-production'

async function shot(page, name, opts = {}) {
  const { scrollY, waitMs = 450 } = opts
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
  const overflowIssues = []
  const fontChecks = []
  const browser = await chromium.launch()

  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    await page.goto(`${BASE}/blog`, { waitUntil: 'networkidle' })
    if (!(await shot(page, `blog-cards-${width}px`))) {
      overflowIssues.push(`blog-cards@${width}`)
    }
    if (!(await shot(page, `blog-list-scrolled-${width}px`, { scrollY: 400 }))) {
      overflowIssues.push(`blog-scroll@${width}`)
    }

    await page.goto(`${BASE}/blog/${EN_SLUG}`, { waitUntil: 'networkidle' })
    if (!(await shot(page, `article-en-top-${width}px`))) {
      overflowIssues.push(`article-en-top@${width}`)
    }
    if (!(await shot(page, `article-en-scrolled-${width}px`, { scrollY: 500 }))) {
      overflowIssues.push(`article-en-scroll@${width}`)
    }

    await page.goto(`${BASE}/blog/${TR_SLUG}`, { waitUntil: 'networkidle' })
    await shot(page, `article-tr-top-${width}px`)

    if (width === 390) {
      const h2Font = await page.evaluate(() => {
        const h2 = document.querySelector('.prose-terminal h2')
        if (!h2) return null
        return getComputedStyle(h2).fontFamily
      })
      fontChecks.push({ width, h2Font })
    }
    await page.close()
  }

  const flow = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await flow.goto(`${BASE}/blog`, { waitUntil: 'networkidle' })
  const tile = flow.locator('.blog-star-tile[data-blog-slug]').first()
  const slug = await tile.getAttribute('data-blog-slug')
  const box = await tile.boundingBox()
  await shot(flow, 'p2-forward-start-390px')
  if (box && slug) {
    const href = `/blog/${slug}`
    const nav = flow.waitForURL(`**${href}`, { timeout: 12000 })
    await flow.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await flow.waitForTimeout(160)
    await shot(flow, 'p2-forward-mid-390px', { waitMs: 0 })
    await nav
    await flow.waitForTimeout(140)
    await shot(flow, 'p2-forward-end-390px', { waitMs: 0 })

    await flow.locator('button[aria-label]').first().click()
    await flow.waitForTimeout(160)
    await shot(flow, 'p2-back-mid-390px', { waitMs: 0 })
    await flow.waitForURL('**/blog**', { timeout: 12000 })
    await flow.waitForTimeout(200)
    await shot(flow, 'p2-back-end-390px')
  }
  await flow.close()
  await browser.close()

  const report = { out: OUT, overflowIssues, fontChecks }
  await writeFile(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
  if (overflowIssues.length) process.exitCode = 1
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})