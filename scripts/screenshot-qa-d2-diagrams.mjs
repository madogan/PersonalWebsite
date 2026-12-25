import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'

const OUT = '/opt/cursor/artifacts/v0.19.0-d2-diagrams-v4'
const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3000'

const POSTS = [
  {
    slug: 'enterprise-agentic-ai-reference-architecture',
    diagrams: 2,
    label: 'enterprise',
  },
  {
    slug: 'ebpf-opentelemetry-shadow-mode',
    diagrams: 2,
    label: 'ebpf',
  },
  { slug: 'agentic-attacks-nonprod', diagrams: 1, label: 'agentic' },
]

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]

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

async function checkOverflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement
    const body = document.body
    return {
      docScrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      overflow: doc.scrollWidth > doc.clientWidth + 1,
    }
  })
}

async function main() {
  await mkdir(OUT, { recursive: true })
  const report = { artifacts: [], issues: [] }

  const browser = await chromium.launch()
  for (const post of POSTS) {
    const url = `${BASE_URL}/blog/${post.slug}`
    for (const vp of VIEWPORTS) {
      for (const theme of ['light', 'dark']) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
        })
        const page = await context.newPage()
        const consoleErrors = []
        page.on('console', (m) => {
          if (m.type() === 'error') consoleErrors.push(m.text())
        })
        page.on('pageerror', (e) => consoleErrors.push(String(e)))

        await page.goto(url, { waitUntil: 'networkidle', timeout: 120000 })
        await applyTheme(page, theme)
        await page.reload({ waitUntil: 'networkidle' })
        const themeAttr = theme === 'dark' ? 'dark' : 'light'
        await page.waitForSelector(
          `.diagram-root img[data-diagram-theme="${themeAttr}"]`,
          { timeout: 60000, state: 'visible' }
        )

        const visibleSrc = await page
          .locator(`.diagram-root img[data-diagram-theme="${themeAttr}"]`)
          .first()
          .getAttribute('src')
        if (!visibleSrc?.includes(`-${theme}.svg`)) {
          report.issues.push({
            url,
            vp,
            theme,
            type: 'wrong-diagram-theme-src',
            visibleSrc,
          })
        }

        const overflow = await checkOverflow(page)
        if (overflow.overflow) {
          report.issues.push({ url, vp, theme, type: 'horizontal-overflow', overflow })
        }
        if (consoleErrors.length) {
          report.issues.push({ url, vp, theme, type: 'console-errors', consoleErrors })
        }

        const roots = page.locator('.diagram-root')
        const count = await roots.count()
        if (count !== post.diagrams) {
          report.issues.push({
            url,
            expected: post.diagrams,
            actual: count,
            type: 'diagram-count',
          })
        }

        for (let i = 0; i < count; i++) {
          const root = roots.nth(i)
          if (vp.width === 1440) {
            const file = `${post.label}-diagram-${i + 1}-inline-${vp.width}px-${theme}.png`
            await root.screenshot({ path: join(OUT, file) })
            report.artifacts.push(file)
          } else if (vp.width === 390 && theme === 'light') {
            const file = `${post.label}-diagram-${i + 1}-inline-${vp.width}px-${theme}.png`
            await root.screenshot({ path: join(OUT, file) })
            report.artifacts.push(file)
          }
        }

        // One fullscreen overlay per post (first diagram, 1440 light)
        if (vp.width === 1440 && theme === 'light') {
          await roots.first().locator('button[aria-label="Enlarge diagram to fullscreen"]').click()
          await page.waitForSelector('[role="dialog"][aria-label="Enlarged diagram"] img', {
            timeout: 30000,
          })
          await page.getByRole('button', { name: 'Fit all' }).click()
          await page.waitForTimeout(300)
          const dialog = page.locator(
            '[role="dialog"][aria-label="Enlarged diagram"] .relative.z-\\[1\\]'
          )
          const file = `${post.label}-overlay-fullscreen-1440px-light.png`
          await dialog.screenshot({ path: join(OUT, file) })
          report.artifacts.push(file)
          await page.keyboard.press('Escape')
          await page.waitForSelector('[role="dialog"][aria-label="Enlarged diagram"]', {
            state: 'detached',
            timeout: 10000,
          })
        }

        await context.close()
      }
    }
  }
  await browser.close()

  await writeFile(join(OUT, 'qa-report.json'), JSON.stringify(report, null, 2))
  console.log(JSON.stringify({ artifacts: report.artifacts.length, issues: report.issues }, null, 2))
  if (report.issues.length) process.exit(1)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})