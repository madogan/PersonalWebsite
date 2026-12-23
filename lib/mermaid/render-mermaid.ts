export type MermaidRenderMode = 'inline' | 'expanded'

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

export function applyMermaidSvgToContainer(
  container: HTMLElement,
  svgMarkup: string,
  mode: MermaidRenderMode
): void {
  container.innerHTML = svgMarkup
  const svgEl = container.querySelector('svg')
  if (!svgEl) return
  svgEl.setAttribute('role', 'img')
  svgEl.classList.add('h-auto')
  if (mode === 'inline') {
    svgEl.classList.add('mx-auto', 'w-full', 'max-w-full')
    svgEl.removeAttribute('height')
    svgEl.removeAttribute('width')
    svgEl.style.width = '100%'
    svgEl.style.maxWidth = '100%'
    svgEl.style.height = 'auto'
  } else {
    svgEl.classList.add('max-w-none')
    svgEl.style.width = 'auto'
    svgEl.style.height = 'auto'
    svgEl.style.maxWidth = 'none'
  }
}