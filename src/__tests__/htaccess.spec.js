import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'

const htaccess = readFileSync(resolve(process.cwd(), 'public/.htaccess'), 'utf8')

describe('.htaccess S5/S10', () => {
  it('bật RewriteEngine và rule www -> apex 301', () => {
    expect(htaccess).toMatch(/^\s*RewriteEngine\s+On\s*$/m)
    expect(htaccess).toMatch(/RewriteCond\s+%\{HTTP_HOST\}\s+\^www\\\.dlteam\\\.io\\\.vn\$\s+\[NC\]/)
    expect(htaccess).toMatch(/RewriteRule\s+\^\(\.\*\)\$\s+https:\/\/dlteam\.io\.vn\/\$1\s+\[R=301,L\]/)
  })

  it('loại trừ /assets/, /images/, /og/ khỏi SPA fallback để asset 404 trả 404 thật', () => {
    const conds = [...htaccess.matchAll(/RewriteCond\s+%\{REQUEST_URI\}\s+(\S+)/g)].map((m) => m[1])
    expect(conds.some((cond) => cond.includes('assets'))).toBe(true)
    expect(conds.some((cond) => cond.includes('images'))).toBe(true)
    expect(conds.some((cond) => cond.includes('og'))).toBe(true)
  })

  it('rule fallback cuối cùng rewrite nội bộ [L], không dùng [R]', () => {
    const rules = htaccess
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('RewriteRule'))
    const fallback = rules[rules.length - 1]
    // Trước prerender fallback là /index.html; sau prerender là /spa.html (vỏ SPA rỗng).
    expect(fallback).toMatch(/RewriteRule\s+\.\s+\/spa\.html\s+\[L\]/)
    expect(fallback).not.toMatch(/\[[^\]]*R/)
  })
})
