#!/usr/bin/env node
/**
 * Renders content/diagrams/*.d2 to committed SVGs under public/diagrams/.
 */
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const SRC_DIR = join(ROOT, 'content', 'diagrams')
const OUT_DIR = join(ROOT, 'public', 'diagrams')
const D2_BIN = join(ROOT, 'node_modules', '.bin', 'd2')
const FONT_REGULAR = join(SRC_DIR, 'fonts', 'Inter-Regular.ttf')
const FONT_BOLD = join(SRC_DIR, 'fonts', 'Inter-SemiBold.ttf')

const RENDER_OVERRIDES = {
  'enterprise-agentic-ref-arch-main.d2': {
    scale: 1,
    pad: 40,
    elkNode: 48,
    elkEdge: 32,
  },
  'openbot-enterprise-stack-part-2-self-hosting.d2': {
    scale: 1,
    pad: 40,
    elkNode: 48,
    elkEdge: 32,
  },
  'openbot-enterprise-stack-part-3-identity.d2': {
    scale: 1,
    pad: 40,
    elkNode: 48,
    elkEdge: 32,
  },
  'openbot-enterprise-stack-overview.d2': {
    scale: 1,
    pad: 40,
    elkNode: 48,
    elkEdge: 32,
  },
}

const THEMES = [
  { id: 'light', themeFile: '_theme-light.d2', themeId: 0, canvas: '#E8E4DC' },
  { id: 'dark', themeFile: '_theme-dark.d2', themeId: 200, canvas: '#05090B' },
]

async function listDiagramSources() {
  const names = await readdir(SRC_DIR)
  return names.filter((n) => n.endsWith('.d2') && !n.startsWith('_')).sort()
}

function postProcessSvg(svg, theme) {
  let out = svg
  if (theme.id === 'dark') {
    out = out.replace(
      '.light-code{display: block}.dark-code{display: none}',
      '.light-code{display: none}.dark-code{display: block}'
    )
  }
  out = out.replace(
    /fill="#FFFFFF" class=" fill-N7"/g,
    `fill="${theme.canvas}" class=" fill-N7"`
  )
  if (theme.id === 'dark') {
    out = out.replace(
      /fill="#1E1E2E" class=" fill-N7"/g,
      `fill="${theme.canvas}" class=" fill-N7"`
    )
  }
  return out
}

async function renderOne(name, theme) {
  const themePath = join(SRC_DIR, theme.themeFile)
  const diagramPath = join(SRC_DIR, name)
  const themeBody = await readFile(themePath, 'utf8')
  const diagramBody = await readFile(diagramPath, 'utf8')
  const combined = `${themeBody}\n\n${diagramBody}`
  const stem = name.replace(/\.d2$/, '')
  const outPath = join(OUT_DIR, `${stem}-${theme.id}.svg`)
  const overrides = RENDER_OVERRIDES[name] ?? {}
  const scale = overrides.scale ?? 1
  const pad = overrides.pad ?? 56
  const elkNode = overrides.elkNode ?? 90
  const elkEdge = overrides.elkEdge ?? 50

  const tmpIn = join(OUT_DIR, `.tmp-${stem}-${theme.id}.d2`)
  await writeFile(tmpIn, combined)

  try {
    execFileSync(
      D2_BIN,
      [
        '--layout=elk',
        `--pad=${pad}`,
        `--scale=${scale}`,
        `--theme=${theme.themeId}`,
        `--font-regular=${FONT_REGULAR}`,
        `--font-bold=${FONT_BOLD}`,
        `--elk-nodeNodeBetweenLayers=${elkNode}`,
        `--elk-edgeNodeBetweenLayers=${elkEdge}`,
        tmpIn,
        outPath,
      ],
      { stdio: 'pipe', cwd: ROOT }
    )
    const svg = await readFile(outPath, 'utf8')
    await writeFile(outPath, postProcessSvg(svg, theme))
    console.log(`wrote ${outPath.replace(ROOT + '/', '')} (scale ${scale})`)
  } finally {
    await import('node:fs/promises').then((fs) =>
      fs.unlink(tmpIn).catch(() => {})
    )
  }
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  const sources = await listDiagramSources()
  for (const name of sources) {
    for (const theme of THEMES) {
      await renderOne(name, theme)
    }
  }
  console.log(
    `Rendered ${sources.length} diagram(s) × ${THEMES.length} themes.`
  )
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
