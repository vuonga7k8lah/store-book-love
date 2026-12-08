import { render } from '@testing-library/react'
import { scrapbook } from '.'
import { emptyBook, visiblePages } from '../types'

const slots = scrapbook.pages.flatMap(p => p.slots)

test('14 trang, hai bìa bắt buộc', () => {
  expect(scrapbook.pages).toHaveLength(14)
  expect(scrapbook.pages[0].required && scrapbook.pages.at(-1)!.required).toBe(true)
})

test('slot id không trùng', () => expect(new Set(slots.map(s => s.id)).size).toBe(slots.length))

test('trang ẩn bị loại, bìa thì không', () => {
  const d = { ...emptyBook(scrapbook), hidden: scrapbook.pages.map(p => p.id) }
  expect(visiblePages(scrapbook, d)).toHaveLength(2)
})

test('mọi trang render được khi chưa có ảnh và với chữ dài tối đa không khoảng trắng', () => {
  const d = emptyBook(scrapbook)
  for (const s of slots) if (s.kind === 'text') d.values[s.id] = 'ễ'.repeat(s.max)
  for (const p of scrapbook.pages) render(<p.Component values={d.values} photoUrl={() => undefined} />)
})
