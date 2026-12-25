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

  it('URL đã prerender (…/index.html) được phục vụ trực tiếp, không 301 thêm dấu /', () => {
    expect(htaccess).toMatch(/RewriteCond\s+%\{REQUEST_FILENAME\}\/index\.html\s+-f/)
    expect(htaccess).toMatch(/RewriteRule\s+\^\(\.\+\?\)\/\?\$\s+\$1\/index\.html\s+\[L\]/)
  })

  it('URL cũ không locale (qr-code, …) được 301 về /vi/…', () => {
    expect(htaccess).toMatch(/RewriteRule\s+\^\(qr-code\|taixuong\|tailieu\|dieukhoan\|chinhsach\)\/\?\$\s+\/vi\/\$1\s+\[R=301,L\]/)
  })

  it('URL lạ trả 404 thật (R=404) với ErrorDocument 404 /404.html', () => {
    const rules = htaccess
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('RewriteRule'))
    const last = rules[rules.length - 1]
    expect(last).toMatch(/RewriteRule\s+\^\s+-\s+\[R=404,L\]/)
    expect(htaccess).toMatch(/^\s*ErrorDocument\s+404\s+\/404\.html\s*$/m)
  })
})
