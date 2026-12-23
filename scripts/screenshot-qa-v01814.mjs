import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'

const OUT = '/opt/cursor/artifacts/v0.18.14-qa'
const AFTER = process.env.AFTER_URL || 'http://127.0.0.1:3000'
const BEFORE =
  process.env.BEFORE_URL || 'https://muhammedalidogan.com'
const SLUG = 'enterprise-agentic-ai-reference-architecture'
const WIDTHS = [1024, 1440, 390]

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

async function measureBlogPost(page) {
  return page.evaluate(() => {
    const shell = document.querySelector('.blog-article-shell')
    const h1 = document.querySelector('article h1')
    const panel = document.querySelector('.prose-terminal')
    const relatedCard = document.querySelector(
      'section a.loose-leaf-card h3'
    )
    const shellRect = shell?.getBoundingClientRect()
    const h1Rect = h1?.getBoundingClientRect()
    const panelRect = panel?.getBoundingClientRect()
    const titleRect = relatedCard?.getBoundingClientRect()
    const docW = document.documentElement.clientWidth
    const overflow =
      document.documentElement.scrollWidth > docW + 1
    return {
      viewport: docW,
      shellWidth: shellRect?.width ?? 0,
      shellLeft: shellRect?.left ?? 0,
      h1Width: h1Rect?.width ?? 0,
      panelWidth: panelRect?.width ?? 0,
      relatedTitleWidth: titleRect?.width ?? 0,
      horizontalOverflow: overflow,
      scrollWidth: document.documentElement.scrollWidth,
    }
  })
}

async function shotBlog(base, label, width, theme) {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  await page.setViewportSize({ width, height: 900 })
  await page.goto(`${base}/blog/${SLUG}`, {
    waitUntil: 'networkidle',
    timeout: 120000,
  })
  await applyTheme(page, theme)
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForSelector('article h1', { timeout: 60000 })
  const metrics = await measureBlogPost(page)
  const file = `blog-post-${label}-${width}px-${theme}.png`
  await page.screenshot({
    path: join(OUT, file),
    fullPage: true,
  })
  await browser.close()
  report.push({ base: label, width, theme, file, metrics })
}

async function testScrollLock(base) {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`${base}/blog/${SLUG}`, { waitUntil: 'networkidle' })
  await page.waitForFunction(
    () =>
      document.querySelector('[aria-label="Enlarge diagram to fullscreen"]') !==
      null,
    { timeout: 120000 }
  )
  const beforeY = await page.evaluate(() => window.scrollY)
  await page.evaluate(() => window.scrollTo(0, 400))
  const btn = page
    .locator('[aria-label="Enlarge diagram to fullscreen"]')
    .first()
  await btn.click()
  await page.getByRole('dialog', { name: 'Enlarged diagram' }).waitFor()
  await page.waitForTimeout(800)
  const yAfterOpen = await page.evaluate(() => window.scrollY)
  await page.evaluate(() => window.scrollBy(0, 250))
  const yAfterScrollBy = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(400)
  const yAfterClose = await page.evaluate(() => window.scrollY)
  await browser.close()
  report.push({
    type: 'scroll-lock',
    base,
    yAfterOpen,
    yAfterScrollBy,
    yAfterClose,
    scrollByMoved: Math.abs(yAfterScrollBy - yAfterOpen) > 2,
  })
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const theme = 'dark'
  for (const width of WIDTHS) {
    await shotBlog(BEFORE, 'before', width, theme)
    await shotBlog(AFTER, 'after', width, theme)
  }
  await testScrollLock(AFTER)
  await writeFile(join(OUT, 'measurements.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})