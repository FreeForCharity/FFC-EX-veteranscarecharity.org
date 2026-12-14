#!/usr/bin/env node
/**
 * Re-wrap the template's 404 page in the cloned site's own design.
 *
 * Why: out/404.html is the Next.js template's page, so a visitor who hits a
 * dead link sees a different-looking website with a second cookie banner
 * (Grateful Hearts side-by-side review, 2026-12-14).
 *
 * What: reuse ffc-wrap-policy-pages.mjs to put the 404 message inside the
 * home page's header and footer, then add a <base> tag. GitHub Pages serves
 * 404.html at whatever path was requested, so the page's relative links need
 * a fixed anchor: the site root, including the github.io base path when there
 * is one (NEXT_PUBLIC_BASE_PATH, the same value the build used).
 *
 *   node scripts/ffc-wrap-404.mjs [outDir]       (default: out)
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { WRAP_MARKER, isNextBuilt, wrapPolicyPage } from './ffc-wrap-policy-pages.mjs'

export function wrap404(outDir, basePath = '') {
  // Next also emits the same template page at /404/ and /_not-found/.
  let any = false
  for (const rel of ['404.html', join('404', 'index.html'), join('_not-found', 'index.html')]) {
    if (wrapOne(outDir, join(outDir, rel), basePath)) any = true
  }
  return any
}

function wrapOne(outDir, pagePath, basePath) {
  const shellPath = join(outDir, 'index.html')
  if (!existsSync(shellPath) || !existsSync(pagePath)) return false
  const page = readFileSync(pagePath, 'utf8')
  if (page.includes(`id="${WRAP_MARKER}"`) || !isNextBuilt(page)) return false
  let out = wrapPolicyPage(readFileSync(shellPath, 'utf8'), page, '', 0)
  if (!out) return false
  const base = `${String(basePath).replace(/\/+$/, '')}/`
  out = out.replace(/<head([^>]*)>/i, (m) => `${m}<base href="${base}">`)
  out = out.replace(/<meta\b[^>]*name=["']robots["'][^>]*>/gi, '')
  out = out.replace(/<\/title>/i, '</title><meta name="robots" content="noindex">')
  writeFileSync(pagePath, out)
  return true
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ok = wrap404(resolve(process.argv[2] || 'out'), process.env.NEXT_PUBLIC_BASE_PATH || '')
  console.log(
    `[ffc-wrap-404] ${ok ? '404 page wrapped' : 'nothing to wrap'} in the site's own design`
  )
}
