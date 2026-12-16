import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'

const OUT = '/opt/cursor/artifacts/v0.18-screenshots'
const BASE = 'http://127.0.0.1:3232'
const WIDTHS = [320, 390, 1440]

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
  const overflowIssues = []
  const browser = await chromium.launch()

  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 800 } })
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
    if (!(await shot(page, `home-hero-${width}px`))) {
      overflowIssues.push(`home-hero @${width}`)
    }

    const blogSectionY = await page.evaluate(() => {
      const el = document.querySelector('[data-fractal-level="2"]')
      return el ? el.getBoundingClientRect().top + window.scrollY - 40 : 1200
    })
    if (!(await shot(page, `home-blog-section-${width}px`, { scrollY: blogSectionY }))) {
      overflowIssues.push(`home-blog @${width}`)
    }

    await page.goto(`${BASE}/blog`, { waitUntil: 'networkidle' })
    if (!(await shot(page, `blog-list-${width}px`))) {
      overflowIssues.push(`blog-list @${width}`)
    }

    await page.goto(
      `${BASE}/blog/why-ai-systems-fail-in-production`,
      { waitUntil: 'networkidle' }
    )
    if (!(await shot(page, `article-en-${width}px`))) {
      overflowIssues.push(`article-en @${width}`)
    }

    await page.goto(`${BASE}/blog/grafana-ai-olay-mudahalesi-devrimi`, {
      waitUntil: 'networkidle',
    })
    if (!(await shot(page, `article-tr-${width}px`))) {
      overflowIssues.push(`article-tr @${width}`)
    }
    await page.close()
  }

  const tapPage = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await tapPage.goto(`${BASE}/blog`, { waitUntil: 'networkidle' })
  const firstCard = tapPage.locator('.blog-star-tile').first()
  const href = await firstCard.locator('xpath=ancestor::a[1]').getAttribute('href')
  const box = await firstCard.boundingBox()
  if (box && href) {
    await shot(tapPage, 'p2-transition-start-390px')
    const clickPromise = tapPage.waitForURL(`**${href}`, { timeout: 10000 })
    await tapPage.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await tapPage.waitForTimeout(180)
    await shot(tapPage, 'p2-transition-mid-390px', { waitMs: 0 })
    await clickPromise
    await tapPage.waitForTimeout(120)
    await shot(tapPage, 'p2-transition-end-390px', { waitMs: 0 })
    await tapPage.click('button[aria-label], button[title]')
    await tapPage.waitForTimeout(180)
    await shot(tapPage, 'p2-back-mid-390px', { waitMs: 0 })
    await tapPage.waitForURL('**/blog**', { timeout: 10000 })
    await tapPage.waitForTimeout(200)
    await shot(tapPage, 'p2-back-end-390px')
    const overflow = await tapPage.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1
    )
    if (!overflow) overflowIssues.push('p2-flow @390')
  }

  await tapPage.close()
  await browser.close()

  console.log(JSON.stringify({ out: OUT, overflowIssues }, null, 2))
  if (overflowIssues.length) process.exitCode = 1
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})