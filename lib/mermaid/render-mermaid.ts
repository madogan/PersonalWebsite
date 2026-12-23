export type MermaidRenderMode = 'inline' | 'expanded'

export type MermaidSvgMetrics = {
  width: number
  height: number
  /** CSS pixel size applied to the SVG element (expanded mode). */
  renderWidth: number
  renderHeight: number
}

export function mermaidThemeVariables(isDark: boolean) {
  return {
    primaryColor: isDark ? '#1a2332' : '#e8f4fc',
    primaryTextColor: isDark ? '#e2e8f0' : '#0f172a',
    primaryBorderColor: isDark ? '#22d3ee' : '#0891b2',
    lineColor: isDark ? '#94a3b8' : '#475569',
    secondaryColor: isDark ? '#0f172a' : '#f1f5f9',
    tertiaryColor: isDark ? '#1e293b' : '#ffffff',
    fontSize: '13px',
  }
}

export function mermaidFlowchartConfig(mode: MermaidRenderMode) {
  const base = {
    htmlLabels: true,
    curve: 'basis' as const,
    padding: mode === 'expanded' ? 16 : 12,
    nodeSpacing: mode === 'expanded' ? 42 : 28,
    rankSpacing: mode === 'expanded' ? 52 : 36,
  }
  return base
}

export async function renderMermaidSvg(
  chart: string,
  id: string,
  isDark: boolean,
  mode: MermaidRenderMode
): Promise<string> {
  const mermaid = (await import('mermaid')).default
  const neonTheme = mermaidThemeVariables(isDark)
  if (mode === 'expanded') {
    neonTheme.fontSize = '16px'
  }

  mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    securityLevel: 'strict',
    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
    themeVariables: neonTheme,
    flowchart: mermaidFlowchartConfig(mode),
  })

  const { svg } = await mermaid.render(`mermaid-${id}-${mode}`, chart.trim())
  return svg
}

function parseSvgNaturalSize(svgEl: SVGSVGElement): { width: number; height: number } {
  const vb = svgEl.viewBox?.baseVal
  if (vb && vb.width > 0 && vb.height > 0) {
    return { width: vb.width, height: vb.height }
  }
  const w = Number.parseFloat(svgEl.getAttribute('width') || '0')
  const h = Number.parseFloat(svgEl.getAttribute('height') || '0')
  if (w > 0 && h > 0) return { width: w, height: h }
  try {
    const box = svgEl.getBBox()
    if (box.width > 0 && box.height > 0) {
      return { width: box.width, height: box.height }
    }
  } catch {
    /* getBBox may fail before attach */
  }
  return { width: 800, height: 600 }
}

/** Expand diagram so nominal label size stays readable (>=14px effective at 1:1). */
export function expandedSvgPixelSize(natural: {
  width: number
  height: number
}): { renderWidth: number; renderHeight: number } {
  const minReadableWidth = 1180
  const scale = Math.max(1, minReadableWidth / Math.max(natural.width, 1))
  return {
    renderWidth: natural.width * scale,
    renderHeight: natural.height * scale,
  }
}

export function applyMermaidSvgToContainer(
  container: HTMLElement,
  svgMarkup: string,
  mode: MermaidRenderMode
): MermaidSvgMetrics | null {
  container.innerHTML = svgMarkup
  const svgEl = container.querySelector('svg')
  if (!svgEl) return null
  svgEl.setAttribute('role', 'img')
  svgEl.classList.add('h-auto')

  const natural = parseSvgNaturalSize(svgEl)

  if (mode === 'inline') {
    svgEl.classList.add('mx-auto', 'w-full', 'max-w-full')
    svgEl.removeAttribute('height')
    svgEl.removeAttribute('width')
    svgEl.style.width = '100%'
    svgEl.style.maxWidth = '100%'
    svgEl.style.height = 'auto'
    return {
      width: natural.width,
      height: natural.height,
      renderWidth: natural.width,
      renderHeight: natural.height,
    }
  }

  const sized = expandedSvgPixelSize(natural)
  svgEl.classList.add('max-w-none', 'block')
  svgEl.setAttribute('width', String(sized.renderWidth))
  svgEl.setAttribute('height', String(sized.renderHeight))
  svgEl.style.width = `${sized.renderWidth}px`
  svgEl.style.height = `${sized.renderHeight}px`
  svgEl.style.maxWidth = 'none'
  if (!svgEl.getAttribute('viewBox') && natural.width > 0) {
    svgEl.setAttribute('viewBox', `0 0 ${natural.width} ${natural.height}`)
  }
  return {
    width: natural.width,
    height: natural.height,
    renderWidth: sized.renderWidth,
    renderHeight: sized.renderHeight,
  }
}