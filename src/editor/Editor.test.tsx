import { act, fireEvent, render, screen } from '@testing-library/react'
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

test('hết chỗ khi lưu ảnh thì báo bằng tiếng Việt', async () => {
  vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 10, height: 10, close() {} })))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage() {}, fillRect() {} } as never)
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(cb => cb(new Blob(['a'])))
  const store = fake({ putPhoto: vi.fn(async () => { throw new DOMException('The quota has been exceeded.', 'QuotaExceededError') }) })
  render(<Editor template={scrapbook} store={store} />)
  fireEvent.change(await screen.findByLabelText('Ảnh bìa'), { target: { files: [new File(['a'], 'a.jpg')] } })
  expect((await screen.findByRole('alert')).textContent).toContain('Không lưu được bản nháp')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('xin trình duyệt giữ bản nháp lâu dài', async () => {
  const persist = vi.fn(async () => true)
  Object.defineProperty(navigator, 'storage', { value: { persist }, configurable: true })
  render(<Editor template={scrapbook} store={fake()} />)
  fireEvent.change(await screen.findByLabelText('Tiêu đề'), { target: { value: 'a' } })
  expect(persist).toHaveBeenCalled()
})

test('lần lưu xong muộn không xoá mất lỗi ảnh', async () => {
  vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('x')))
  let finish = () => {}
  const store = fake({ save: vi.fn(() => new Promise<void>(r => { finish = r })) })
  render(<Editor template={scrapbook} store={store} />)
  fireEvent.change(await screen.findByLabelText('Tiêu đề'), { target: { value: 'a' } })
  fireEvent.change(screen.getByLabelText('Ảnh bìa'), { target: { files: [new File(['a'], 'a.jpg')] } })
  await screen.findByRole('alert')
  await act(async () => finish())
  expect(screen.getByRole('alert').textContent).toContain('Không đọc được ảnh này')
  vi.unstubAllGlobals()
})

test('khi chưa có bản nháp trên máy thì nạp sẵn dữ liệu và ảnh tĩnh của sách kỷ niệm 3 năm', async () => {
  const store = fake()
  const { container } = render(<Editor template={scrapbook} store={store} />)
  const titleInput = (await screen.findByLabelText('Tiêu đề')) as HTMLInputElement
  expect(titleInput.value).toBe('Ba năm mình bên nhau')
  expect(container.querySelector('.preview [data-photo-id="m072"] img')?.getAttribute('src')).toContain('m072.webp')
  expect(store.getPhoto).not.toHaveBeenCalled()
})
