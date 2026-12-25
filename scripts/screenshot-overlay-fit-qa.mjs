import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'

const OUT = '/opt/cursor/artifacts/v0.19.1-diagram-overlay-fit'
const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:3000'

const CASES = [
  {
    slug: 'enterprise-agentic-ai-reference-architecture',
    label: 'enterprise-main',
    diagramIndex: 0,
  },
  {
    slug: 'agentic-attacks-nonprod',
    label: 'agentic',
    diagramIndex: 0,
  },
]

const VIEWPORTS = [
  { width: 390, height: 844, themes: ['light', 'dark'] },
  { width: 1440, height: 900, themes: ['light'] },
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

async function main() {
  await mkdir(OUT, { recursive: true })
  const browser = await chromium.launch()

  for (const vp of VIEWPORTS) {
    for (const theme of vp.themes) {
      for (const c of CASES) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
        })
        const page = await context.newPage()
        const url = `${BASE_URL}/blog/${c.slug}`
        await page.goto(url, { waitUntil: 'networkidle', timeout: 120000 })
        await applyTheme(page, theme)
        await page.reload({ waitUntil: 'networkidle' })

        const root = page.locator('.diagram-root').nth(c.diagramIndex)
        await root.waitFor({ state: 'visible', timeout: 60000 })
        await root.locator('button[aria-label="Enlarge diagram to fullscreen"]').click()
        const dialog = page.locator('[role="dialog"][aria-label="Enlarged diagram"]')
        await dialog.waitFor({ state: 'visible', timeout: 30000 })
        const themeAttr = theme === 'dark' ? 'dark' : 'light'
        await page.waitForSelector(
          `[role="dialog"] img[data-diagram-theme="${themeAttr}"]`,
          { state: 'visible', timeout: 30000 }
        )
        await page.waitForTimeout(350)

        const metrics = await page.evaluate(() => {
          const dialogEl = document.querySelector('[role="dialog"][aria-label="Enlarged diagram"]')
          const vpEl = dialogEl?.querySelector('.min-h-0.flex-1')
          const wrap = vpEl?.querySelector('.will-change-transform')
          const theme = document.documentElement.classList.contains('dark')
            ? 'dark'
            : 'light'
          const img = vpEl?.querySelector(`img[data-diagram-theme="${theme}"]`)
          if (!vpEl || !wrap || !img) return null
          const vpRect = vpEl.getBoundingClientRect()
          const imgRect = img.getBoundingClientRect()
          return {
            vpW: vpRect.width,
            vpH: vpRect.height,
            imgW: imgRect.width,
            imgH: imgRect.height,
            fits:
              imgRect.width <= vpRect.width + 2 && imgRect.height <= vpRect.height + 2,
          }
        })

        const panel = dialog.locator('.relative.z-\\[1\\]')
        const file = `${c.label}-overlay-${vp.width}px-${theme}-on-open.png`
        await panel.screenshot({ path: join(OUT, file) })
        console.log(JSON.stringify({ file, metrics }))

        await context.close()
      }
    }
  }

  await browser.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})