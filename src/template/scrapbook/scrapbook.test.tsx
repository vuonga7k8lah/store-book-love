import { render } from '@testing-library/react'
import { scrapbook } from '.'
import { MEDIA_ITEMS } from './mediaManifest'
import { emptyBook, initialBook, visiblePages, type PhotoValue } from '../types'

const slots = scrapbook.pages.flatMap(p => p.slots)
const photoSlots = slots.filter(s => s.kind === 'photo')

test('35 trang chia đủ 6 mục chương, gồm 5 mẫu trang cute & lãng mạn mới, hai bìa bắt buộc', () => {
  expect(scrapbook.pages).toHaveLength(35)
  expect(scrapbook.pages[0].id).toBe('bia')
  expect(scrapbook.pages.at(-1)!.id).toBe('biasau')
  expect(scrapbook.pages[0].required && scrapbook.pages.at(-1)!.required).toBe(true)

  const pageIds = scrapbook.pages.map(p => p.id)
  for (const cuteId of ['lich1712', 'tinnhan', 'vetauyeu', 'dayanh', 'phieuyeu']) {
    expect(pageIds).toContain(cuteId)
  }

  const chapterIds = (scrapbook.chapters ?? []).map(c => c.id)
  expect(chapterIds).toEqual(['mo-dau', 'doi-thuong', 'vi-vu', 'marathon', 've-mot-nha', 'mot-doi'])
  for (const p of scrapbook.pages) {
    expect(chapterIds).toContain(p.chapterId)
  }
})

test('slot id không trùng và tổng số ô ảnh là 113', () => {
  expect(new Set(slots.map(s => s.id)).size).toBe(slots.length)
  expect(photoSlots).toHaveLength(113)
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

test('photobooth dùng lưới 2x2 và các trang ảnh giữ khung tỷ lệ chuẩn hiển thị >= 80% ảnh không bị ép hẹp', () => {
  const d = initialBook(scrapbook)
  const renderPage = (id: string) => {
    const p = scrapbook.pages.find(pg => pg.id === id)!
    return render(<p.Component values={d.values} photoUrl={pid => `/media/photos/${pid}.webp`} />).container
  }
  const batdau = renderPage('batdau')
  expect(batdau.querySelector('.split-num')).toBeNull()
  expect(batdau.querySelector('.duo-portraits')).toBeTruthy()

  const pb = renderPage('photobooth')
  expect(pb.querySelector('.quad-portraits')).toBeTruthy()

  const anhoi = renderPage('anhoi')
  expect(anhoi.querySelector('.quad-landscapes')).toBeTruthy()

  const thanhhon1 = renderPage('thanhhon1')
  expect(thanhhon1.querySelector('.duo-landscapes')).toBeTruthy()

  for (const id of ['phim1', 'phim2', 'phaohoa']) {
    const c = renderPage(id)
    expect(c.querySelector('.trio-strip')).toBeTruthy()
  }
})

test('trang 20 điều thương vợ dùng CSS Grid 2 cột thay vì multi-column tránh tràn mất mục 19-20', async () => {
  const fsMod = 'node:' + 'fs'
  const fs = (await import(/* @vite-ignore */ fsMod)) as { readFileSync(p: string, enc: string): string }
  const css = fs.readFileSync('src/template/scrapbook/style.css', 'utf-8')
  const thingsRule = css.split('.things')[1]?.split('}')[0] ?? ''
  expect(thingsRule).toContain('display: grid')
  expect(thingsRule).not.toContain('columns: 2')
})
