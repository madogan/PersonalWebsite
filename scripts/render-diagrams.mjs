#!/usr/bin/env node
/**
 * Renders content/diagrams/*.d2 to committed SVGs under public/diagrams/.
 * Uses terrastruct-d2-bin (ELK layout). Does not run on Vercel — pre-render only.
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

const THEMES = [
  { id: 'light', themeFile: '_theme-light.d2', themeId: 0 },
  { id: 'dark', themeFile: '_theme-dark.d2', themeId: 200 },
]

async function listDiagramSources() {
  const names = await readdir(SRC_DIR)
  return names.filter((n) => n.endsWith('.d2') && !n.startsWith('_')).sort()
}

function postProcessSvg(svg, themeId) {
  let out = svg
  if (themeId === 'dark') {
    out = out.replace(
      '.light-code{display: block}.dark-code{display: none}',
      '.light-code{display: none}.dark-code{display: block}'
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

  const tmpIn = join(OUT_DIR, `.tmp-${stem}-${theme.id}.d2`)
  await writeFile(tmpIn, combined)

  try {
    execFileSync(
      D2_BIN,
      [
        '--layout=elk',
        '--pad=56',
        '--scale=1',
        `--theme=${theme.themeId}`,
        `--font-regular=${FONT_REGULAR}`,
        `--font-bold=${FONT_BOLD}`,
        '--elk-nodeNodeBetweenLayers=90',
        '--elk-edgeNodeBetweenLayers=50',
        tmpIn,
        outPath,
      ],
      { stdio: 'pipe', cwd: ROOT }
    )
    const svg = await readFile(outPath, 'utf8')
    await writeFile(outPath, postProcessSvg(svg, theme.id))
    console.log(`wrote ${outPath.replace(ROOT + '/', '')}`)
  } finally {
    await import('node:fs/promises').then((fs) => fs.unlink(tmpIn).catch(() => {}))
  }
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true })
  const sources = await listDiagramSources()
  if (sources.length === 0) {
    console.error('No diagram sources found in content/diagrams/')
    process.exit(1)
  }
  for (const name of sources) {
    for (const theme of THEMES) {
      await renderOne(name, theme)
    }
  }
  console.log(`Rendered ${sources.length} diagram(s) × ${THEMES.length} themes.`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})