import { chromium } from 'playwright'

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1280, height: 800 },
]

const THEMES = ['light', 'dark']

async function measure(page) {
  return page.evaluate(() => {
    const header = document.querySelector('header')
    if (!header) return null

    const themeBtn = header.querySelector('[aria-label*="mode"], [aria-label="Toggle theme"]')
    const menuBtn = header.querySelector('[aria-label="Open menu"], [aria-label="Close menu"]')
    if (!themeBtn || !menuBtn) return { error: 'buttons not found' }

    const themeWrap = themeBtn.parentElement
    const menuWrap = menuBtn.parentElement
    const tr = themeBtn.getBoundingClientRect()
    const mr = menuBtn.getBoundingClientRect()
    const twr = themeWrap?.getBoundingClientRect()
    const mwr = menuWrap?.getBoundingClientRect()

    return {
      theme: { top: tr.top, bottom: tr.bottom, height: tr.height },
      menu: { top: mr.top, bottom: mr.bottom, height: mr.height },
      deltaY: Math.abs(tr.top - mr.top),
      deltaBottom: Math.abs(tr.bottom - mr.bottom),
      themeWrapHeight: twr?.height,
      menuWrapHeight: mwr?.height,
    }
  })
}

let failed = false

const browser = await chromium.launch()
const context = await browser.newContext()

for (const viewport of VIEWPORTS) {
  for (const theme of THEMES) {
    const page = await context.newPage()
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.emulateMedia({ colorScheme: theme })
    await page.goto('http://127.0.0.1:3232/', { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)

    const result = await measure(page)
    const label = `${viewport.name} ${theme}`
    console.log(JSON.stringify({ label, ...result }))

    const menuHidden = result?.menu?.height === 0

    if (!result || result.error) {
      failed = true
      console.error(`FAIL ${label}: ${result?.error ?? 'no result'}`)
    } else if (menuHidden) {
      if (result.theme.height !== 40 || result.themeWrapHeight !== 40) {
        failed = true
        console.error(`FAIL ${label}: theme control not 40px when menu hidden`)
      } else {
        console.log(`PASS ${label} (menu hidden at desktop)`)
      }
    } else if (result.deltaY >= 0.5 || result.deltaBottom >= 0.5) {
      failed = true
      console.error(
        `FAIL ${label}: deltaY=${result.deltaY.toFixed(2)} deltaBottom=${result.deltaBottom.toFixed(2)}`
      )
    } else {
      console.log(`PASS ${label}`)
    }

    await page.close()
  }
}

await browser.close()
process.exit(failed ? 1 : 0)