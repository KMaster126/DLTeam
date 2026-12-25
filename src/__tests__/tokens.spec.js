import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

// vitest.config.js đặt root = thư mục repo.
const root = process.cwd()
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8')

describe('design tokens S10', () => {
  it('tokens.css khai báo --dt-color-primary và token font', () => {
    const tokens = read('src/styles/tokens.css')
    expect(tokens).toContain('--dt-color-primary: #2563eb')
    expect(tokens).toContain('--dt-color-primary-hover: #1d4ed8')
    expect(tokens).toContain('--dt-font-sans:')
    // Không còn tên biến trần dễ bị daisyUI ghi đè.
    expect(tokens).not.toMatch(/--color-primary:/)
  })

  it('main.css nối token và các component chính dùng var(--dt-...)', () => {
    const main = read('src/assets/main.css')
    expect(main).toContain('var(--dt-font-sans)')

    for (const file of [
      'src/components/ui/BaseButton.vue',
      'src/components/sections/ToolCardGrid.vue',
      'src/components/ui/BaseBadge.vue',
    ]) {
      expect(read(file), `${file} chưa dùng token --dt-`).toMatch(/var\(--dt-/)
    }
  })
})
