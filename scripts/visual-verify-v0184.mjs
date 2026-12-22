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

function parseRgb(rgb) {
  const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (!m) return null
  return [Number(m[1]), Number(m[2]), Number(m[3])]
}

function luminance(rgb) {
  const [r, g, b] = rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

async function themeSurfaceSync(page) {
  return page.evaluate(() => {
    const isDark = document.documentElement.classList.contains('dark')
    const bodyBg = getComputedStyle(document.body).backgroundColor
    const headerBg = document.querySelector('header')
      ? getComputedStyle(document.querySelector('header')).backgroundColor
      : ''
    const panel = document.querySelector('.fractal-readable-panel')
    const panelBg = panel ? getComputedStyle(panel).backgroundColor : ''
    return { isDark, bodyBg, headerBg, panelBg }
  })
}

async function themeSyncOk(page) {
  const surfaces = await themeSurfaceSync(page)
  const body = parseRgb(surfaces.bodyBg)
  const panel = parseRgb(surfaces.panelBg)
  const header = parseRgb(surfaces.headerBg)
  if (!body || !panel || !header) return { ok: false, surfaces, reason: 'parse' }
  const bodyL = luminance(body)
  const panelL = luminance(panel)
  const headerL = luminance(header)
  const dark = surfaces.isDark
  const bodyDark = bodyL < 128
  const panelDark = panelL < 128
  const headerDark = headerL < 128
  const ok =
    dark === bodyDark &&
    dark === panelDark &&
    dark === headerDark &&
    Math.abs(bodyL - panelL) < 90 &&
    Math.abs(bodyL - headerL) < 90
  return { ok, surfaces, bodyL, panelL, headerL }
}

async function clickThemeToggle(page) {
  const toggle = page.locator('button[aria-label^="Switch to"]').first()
  await toggle.waitFor({ state: 'visible' })
  await toggle.click()
  await page.waitForTimeout(500)
}

async function articleBackLabelOk(page) {
  return page.evaluate(() => {
    const btn = document.querySelector('.article-header-back')
    if (!btn) return { ok: false, reason: 'no-button' }
    const text = (btn.textContent ?? '').trim()
    const arrowGlyphs = (text.match(/←/g) ?? []).length
    return {
      ok: arrowGlyphs === 0,
      text,
      aria: btn.getAttribute('aria-label'),
    }
  })
}

async function chromeChecks(page) {
  return page.evaluate(() => {
    const statusBarGone = !document.querySelector('[data-status-bar]') && document.body.innerText.split('\n').every((line) => !line.includes('yazı:') || !line.includes('yığın:'))
    const hasOldStatus =
      document.body.innerText.includes('yazı:') &&
      document.body.innerText.includes('yığın:') &&
      document.body.innerText.includes('konum:')
    const prompt = document.querySelector('header a[href="/"]')?.textContent?.trim()
    const heroButtons = [...document.querySelectorAll('#home a')].map((a) =>
      a.textContent?.trim()
    )
    const hasLinkedIn = heroButtons.some((t) => t === 'linkedin')
    return {
      statusBarRemoved: !hasOldStatus,
      prompt,
      promptOk: prompt === 'muhammedalidogan:~$',
      hasLinkedIn,
      heroButtons,
    }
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
      path: path.join(OUT, `home-${vp.width}px-header-chrome.png`),
      clip: { x: 0, y: 0, width: vp.width, height: Math.min(220, vp.height) },
    })

    const chrome = await chromeChecks(page)
    if (!chrome.statusBarRemoved) {
      issues.push({ width: vp.width, kind: 'status-bar', chrome })
    }
    if (!chrome.promptOk) {
      issues.push({ width: vp.width, kind: 'nav-prompt', chrome })
    }
    if (!chrome.hasLinkedIn) {
      issues.push({ width: vp.width, kind: 'hero-linkedin', chrome })
    }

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

    const articlePage = await browser.newPage({ viewport: vp })
    await articlePage.goto(`${BASE}/blog`, { waitUntil: 'networkidle' })
    const firstSlug = await articlePage.evaluate(() => {
      const link = document.querySelector('a[href^="/blog/"]')
      return link?.getAttribute('href') ?? null
    })
    if (firstSlug) {
      await articlePage.goto(`${BASE}${firstSlug}`, { waitUntil: 'networkidle' })
      await articlePage.screenshot({
        path: path.join(OUT, `article-${vp.width}px-header.png`),
        clip: { x: 0, y: 0, width: vp.width, height: Math.min(200, vp.height) },
      })
      const articleOverflow = await horizontalOverflow(articlePage)
      if (!articleOverflow.ok) {
        issues.push({ width: vp.width, kind: 'article-overflow', articleOverflow })
      }
    }
    await articlePage.close()

    await page.close()
  }

  for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport: vp })
    await page.goto(`${BASE}/`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(300)

    const darkSync = await themeSyncOk(page)
    if (!darkSync.ok) {
      issues.push({ width: vp.width, kind: 'theme-dark-sync', darkSync })
    }
    await page.screenshot({
      path: path.join(OUT, `theme-${vp.width}px-dark-home.png`),
      fullPage: false,
    })

    await clickThemeToggle(page)
    const lightSync = await themeSyncOk(page)
    if (!lightSync.ok || lightSync.surfaces.isDark) {
      issues.push({ width: vp.width, kind: 'theme-light-sync', lightSync })
    }
    await page.screenshot({
      path: path.join(OUT, `theme-${vp.width}px-light-home.png`),
      fullPage: false,
    })

    await clickThemeToggle(page)
    const backDark = await themeSyncOk(page)
    if (!backDark.ok || !backDark.surfaces.isDark) {
      issues.push({ width: vp.width, kind: 'theme-back-dark', backDark })
    }

    await page.close()
  }

  const articlePage = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await articlePage.goto(`${BASE}/blog`, { waitUntil: 'networkidle' })
  const slug = await articlePage.evaluate(() => {
    const link = document.querySelector('a[href^="/blog/"]')
    return link?.getAttribute('href') ?? null
  })
  if (slug) {
    await articlePage.goto(`${BASE}${slug}`, { waitUntil: 'networkidle' })
    await articlePage.setViewportSize({ width: 390, height: 844 })
    const back = await articleBackLabelOk(articlePage)
    if (!back.ok) issues.push({ kind: 'article-back-label', back })
    await articlePage.screenshot({
      path: path.join(OUT, 'article-390px-back-button.png'),
      clip: { x: 0, y: 0, width: 390, height: 120 },
    })
  }
  await articlePage.close()

  await browser.close()
  console.log(JSON.stringify({ out: OUT, issues }, null, 2))
  if (issues.length) process.exit(1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})