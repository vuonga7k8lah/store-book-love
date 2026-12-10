import { render } from '@testing-library/react'
import { scrapbook } from '.'
import { MEDIA_ITEMS } from './mediaManifest'
import { emptyBook, initialBook, visiblePages, type PhotoValue } from '../types'

const slots = scrapbook.pages.flatMap(p => p.slots)
const photoSlots = slots.filter(s => s.kind === 'photo')

test('30 trang chia đủ 6 mục chương, hai bìa bắt buộc', () => {
  expect(scrapbook.pages).toHaveLength(30)
  expect(scrapbook.pages[0].id).toBe('bia')
  expect(scrapbook.pages.at(-1)!.id).toBe('biasau')
  expect(scrapbook.pages[0].required && scrapbook.pages.at(-1)!.required).toBe(true)

  const chapterIds = (scrapbook.chapters ?? []).map(c => c.id)
  expect(chapterIds).toEqual(['mo-dau', 'doi-thuong', 'vi-vu', 'marathon', 've-mot-nha', 'mot-doi'])
  for (const p of scrapbook.pages) {
    expect(chapterIds).toContain(p.chapterId)
  }
})

test('slot id không trùng và tổng số ô ảnh là 102', () => {
  expect(new Set(slots.map(s => s.id)).size).toBe(slots.length)
  expect(photoSlots).toHaveLength(102)
})

test('initialBook điền kín 100% ô ảnh và phủ trọn cả 98 media độc nhất', () => {
  const book = initialBook(scrapbook)
  const usedIds = new Set<string>()
  for (const s of photoSlots) {
    const val = book.values[s.id] as PhotoValue | undefined
    expect(val?.photoId).toBeTruthy()
    usedIds.add(val!.photoId)
  }
  for (const item of MEDIA_ITEMS) {
    expect(usedIds.has(item.id)).toBe(true)
  }
  expect(usedIds.size).toBe(98)

  const serialized = JSON.stringify(book.values)
  expect(serialized).toContain('Hùng Vương')
  expect(serialized).toContain('Phạm Hạnh')
  expect(serialized).toContain('2023-12-17')
  expect(serialized).toContain('2025-03-03')
  expect(serialized).toContain('2026-03-15')
  expect(serialized).toContain('2026-03-28')
  expect(serialized).toContain('2026-12-17')
  expect(serialized).toContain('Một Đời')
})

test('ô có video render thẻ video + nhãn LIVE và gắn data-photo-id cho Lightbox', () => {
  const book = initialBook(scrapbook)
  const pageWithLive = scrapbook.pages.find(p =>
    p.slots.some(s => s.kind === 'photo' && (book.values[s.id] as PhotoValue)?.photoId === 'm098'),
  )!
  expect(pageWithLive).toBeDefined()
  const { container } = render(
    <pageWithLive.Component
      values={book.values}
      photoUrl={id => `/media/photos/${id}.webp`}
      videoUrl={id => (id === 'm098' ? '/media/videos/m098.mp4' : undefined)}
    />,
  )
  expect(container.querySelector('[data-photo-id="m098"] video')).toBeTruthy()
  expect(container.textContent).toContain('LIVE')
})

test('trang ẩn bị loại, bìa thì không', () => {
  const d = { ...emptyBook(scrapbook), hidden: scrapbook.pages.map(p => p.id) }
  expect(visiblePages(scrapbook, d)).toHaveLength(2)
})

test('mọi trang render được khi chưa có ảnh và với chữ dài tối đa không khoảng trắng', () => {
  const d = emptyBook(scrapbook)
  for (const s of slots) if (s.kind === 'text') d.values[s.id] = 'ễ'.repeat(s.max)
  for (const p of scrapbook.pages) render(<p.Component values={d.values} photoUrl={() => undefined} />)
})
