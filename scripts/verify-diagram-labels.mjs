#!/usr/bin/env node
/** Extract visible label text from rendered SVGs and compare to Mermaid source strings. */
import { readFile, readdir } from 'node:fs/promises'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SVG_DIR = join(ROOT, 'public', 'diagrams')

const EXPECTED = {
  'agentic-attacks-nonprod': [
    'Caller',
    'developer · CI · reviewer · agent',
    'Anonymous or',
    'revoked caller',
    'Asset inventory',
    'domains',
    'default',
    'routes',
    'previews',
    'APIs',
    'Identity-gated edge',
    'authenticate + authorize',
    'Blocked before',
    'application code',
    'Boundary proxy',
    'validates identity assertion',
    'Short-lived, scoped tokens',
    'Token- and session-scoped',
    'rate limits',
    'Repeated trigger →',
    'automatic revocation',
    'NON-PRODUCTION',
    'no public ingress',
    'Staging · test · QA',
    'PR preview environments',
    'random, expiring URLs',
    'Masked or synthetic data',
    'Shared observability',
    'enumeration · 4xx patterns · token volume',
  ],
  'ebpf-shadow-architecture': [
    'Applications',
    'SDKs · APM agents · uninstrumented',
    'eBPF agent',
    'DaemonSet / host agent',
    'OTel Collector',
    'agent tier',
    'EACH LINUX NODE',
    'OTel Collector',
    'gateway tier',
    'Backends',
    'metrics · traces · APM',
    'Comparison layer',
    'shadow vs. existing',
    'CENTRAL PLATFORM',
    'Windows hosts',
    'SDK / APM agents only',
    'kernel + library probes',
    'SDK / APM telemetry',
    'OTLP',
    'no eBPF agent',
  ],
  'ebpf-shadow-rollout': [
    '1 · Inventory',
    'services, OS, kernels, TLS, owners',
    '2 · Deploy in shadow',
    'separate prefix / dataset',
    '3 · Compare per service',
    'rate · errors · latency',
    'Acceptance criteria met',
    'and gaps explained?',
    'Tune config, fix mapping,',
    'or keep existing agent',
    '4 · Cut over dashboards',
    'and alerts per service',
    '5 · Keep both for a',
    'bake period, then retire',
  ],
  'enterprise-agentic-ref-arch-main': [
    'HUMAN & CLIENT PLANE',
    'Human Roles',
    'Requester · Operations',
    'Enterprise AI Client',
    'Request · Response · Approval Status',
    'AGENT PLANE',
    'Agent',
    'Executes task · Guardrails applied',
    'Agent Runtime',
    'Agents · Prompts · Guardrails · MCP · Publishing',
    'Data Sources',
    'Session history · Agent memory',
    'Corporate KB · Allowlisted web',
    '(Runtime data layer: ACL / scope / retention)',
    'GATEWAYS',
    'LLM Gateway',
    'Routes model calls;',
    'logs access & usage',
    'MCP Gateway',
    'Inspects tool calls;',
    'routes to approved MCPs',
    'DECISION / ROUTING',
    'Approval Service',
    'Classifies request T0–T3',
    'T0–T2: Policy + required approvals',
    'T3: Central ITSM + Policy check',
    'POLICY PLANE',
    'Policy Engine',
    'Allow · Deny · Additional Approval',
    'T3 CENTRAL CONTROL',
    'Approval Service (T3)',
    'ITSM + Operation Context',
    'Enforced by Gateway',
    'ITSM / Change Mgmt',
    'Approval Record',
    'MODEL & TOOL ENDPOINTS',
    'Approved Models',
    'Enterprise LLM services',
    'MCP Servers',
    'Execute allowed tools',
    'TARGET SYSTEMS',
    'Operational Targets',
    'Compute · Identity · Network · Mail · Management',
    'AUDIT & SECURITY (CROSS-CUTTING)',
    'Central Log / Trace',
    'Correlation ID · T3 Audit Ref · Tamper-evident',
    'SIEM / SOC',
    'Anomaly detection · Alerting',
    'Secret & Identity',
    'Service identities · Vault · Least privilege',
    'Kill Switch',
    'Halts agent, tool, or model route on risk',
  ],
  'enterprise-agentic-permission-intersection': [
    'IDENTITY & REQUEST',
    'AI Client / Agent Runtime',
    'Verified User + Agent',
    'Action, Target & Session',
    '(Never extracted from LLM text)',
    'Gateway',
    'LLM: model call',
    'MCP: tool call',
    'Carries request & decision',
    'CLASSIFICATION',
    'Approval Service',
    'Determines risk: T0–T3',
    'Returns deny / missing approval',
    'POLICY ENGINE',
    'User + Agent Authorization',
    'Allow · Deny · Additional Approval',
    '(T3: evaluated after valid ITSM check)',
    'Target Resource / Execution',
    'Target ACL check after allow & approvals',
    'T3: CENTRAL ITSM APPROVAL CONTROL',
    'ITSM + Context Verification',
    'Gateway enforces decision',
    'ITSM Approval Record',
    'Deny / missing / unreachable: STOP',
    'If No Approval: Return to User',
    'Wait for required approval chain.',
    'Re-trigger After Approval',
    'Same context & approval re-verified.',
  ],
}

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#160;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
}

function stripTags(html) {
  return decodeEntities(
    html
      .replace(/<[^>]+>/g, '\n')
      .replace(/\s+/g, ' ')
      .trim()
  )
}

async function svgText(name, theme) {
  const path = join(SVG_DIR, `${name}-${theme}.svg`)
  const raw = await readFile(path, 'utf8')
  const chunks = []
  for (const m of raw.matchAll(/<foreignObject[\s\S]*?<\/foreignObject>/g)) {
    chunks.push(stripTags(m[0]))
  }
  for (const m of raw.matchAll(/<tspan[^>]*>([^<]*)<\/tspan>/g)) {
    const t = decodeEntities(m[1].trim())
    if (t) chunks.push(t)
  }
  for (const m of raw.matchAll(/<text[^>]*>([^<]+)<\/text>/g)) {
    chunks.push(decodeEntities(m[1]))
  }
  return decodeEntities(chunks.join('\n'))
}

async function main() {
  const failures = []
  for (const name of Object.keys(EXPECTED)) {
    for (const theme of ['light', 'dark']) {
      const blob = await svgText(name, theme)
      for (const phrase of EXPECTED[name]) {
        if (!blob.includes(phrase)) {
          failures.push({ name, theme, missing: phrase })
        }
      }
    }
  }
  if (failures.length) {
    console.error(JSON.stringify(failures, null, 2))
    process.exit(1)
  }
  const all = Object.values(EXPECTED).flat()
  console.log(JSON.stringify({ verifiedPhrases: all.length, diagrams: Object.keys(EXPECTED).length }, null, 2))
  console.log(all.join('\n'))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})