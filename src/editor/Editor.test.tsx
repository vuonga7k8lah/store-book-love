import { fireEvent, render, screen } from '@testing-library/react'
import { Editor } from './Editor'
import { scrapbook } from '../template/scrapbook'
import type { BookStore } from '../store/bookStore'

const fake = (over: Partial<BookStore> = {}): BookStore => ({
  load: vi.fn(async () => undefined),
  save: vi.fn(async () => {}),
  putPhoto: vi.fn(async () => 'p1'),
  getPhoto: vi.fn(async () => undefined),
  clear: vi.fn(async () => {}),
  ...over,
})

test('gõ chữ là lưu ngay', async () => {
  const store = fake()
  render(<Editor template={scrapbook} store={store} />)
  fireEvent.change(await screen.findByLabelText('Tiêu đề'), { target: { value: 'Yêu' } })
  expect(store.save).toHaveBeenLastCalledWith(
    expect.objectContaining({ values: expect.objectContaining({ bia_tieude: 'Yêu' }) }))
})

test('lưu lỗi thì báo', async () => {
  const store = fake({ save: vi.fn(async () => { throw new Error('full') }) })
  render(<Editor template={scrapbook} store={store} />)
  fireEvent.change(await screen.findByLabelText('Tiêu đề'), { target: { value: 'a' } })
  expect((await screen.findByRole('alert')).textContent).toContain('Không lưu được bản nháp')
})
