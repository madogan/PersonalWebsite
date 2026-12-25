export type DiagramRenderMode = 'inline' | 'expanded'

export type DiagramSvgMetrics = {
  width: number
  height: number
  renderWidth: number
  renderHeight: number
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

/** Expand diagram so nominal label size stays readable in fullscreen overlay. */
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

export function applyDiagramSvgToContainer(
  container: HTMLElement,
  svgMarkup: string,
  mode: DiagramRenderMode,
  options?: { alt?: string; title?: string }
): DiagramSvgMetrics | null {
  container.innerHTML = svgMarkup
  const svgEl = container.querySelector('svg')
  if (!svgEl) return null
  svgEl.setAttribute('role', 'img')
  if (options?.alt) svgEl.setAttribute('aria-label', options.alt)
  if (options?.title) {
    const titleEl = document.createElementNS('http://www.w3.org/2000/svg', 'title')
    titleEl.textContent = options.title
    svgEl.prepend(titleEl)
  }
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

export function diagramPublicPath(name: string, isDark: boolean): string {
  const theme = isDark ? 'dark' : 'light'
  return `/diagrams/${name}-${theme}.svg`
}