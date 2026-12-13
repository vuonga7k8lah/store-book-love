import { act, fireEvent, render, screen } from '@testing-library/react'
import { App } from './App'
import { bookStore } from './store/bookStore'

beforeEach(async () => {
  location.hash = ''
  await bookStore.clear()
})

test('trang chủ hiển thị thiệp kỷ niệm 3 năm tặng vợ Phạm Hạnh thay vì trang công cụ chung', async () => {
  render(<App />)
  expect(await screen.findByText(/Phạm Hạnh/)).toBeTruthy()
  expect(screen.getByText(/17\.12\.2023/)).toBeTruthy()
  expect(screen.queryByText(/Chọn đủ 100 ảnh/)).toBeNull()
})

test('bấm Mở sách & bật nhạc sẽ phát nhạc và hiển thị cuốn sách có nút Xem nhanh (không còn thanh category)', async () => {
  const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  render(<App />)

  await act(async () => {
    fireEvent.click(await screen.findByRole('button', { name: /Mở sách & bật nhạc/i }))
  })

  expect(playSpy).toHaveBeenCalledTimes(1)
  expect(await screen.findByRole('button', { name: /Xem nhanh/i })).toBeTruthy()
  expect(screen.queryByRole('navigation', { name: 'Mục lục chương' })).toBeNull()
  playSpy.mockRestore()
})

test('bấm Mở không bật nhạc sẽ mở thẳng vào sách mà không phát nhạc', async () => {
  const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  render(<App />)

  await act(async () => {
    fireEvent.click(await screen.findByRole('button', { name: /Mở không bật nhạc/i }))
  })

  expect(playSpy).not.toHaveBeenCalled()
  expect(await screen.findByRole('button', { name: /Xem nhanh/i })).toBeTruthy()
  playSpy.mockRestore()
})

test('mở sách rồi sang #/sua và quay lại #/ sẽ hiển thị lại tấm thiệp mở quà', async () => {
  render(<App />)
  await act(async () => {
    fireEvent.click(await screen.findByRole('button', { name: /Mở không bật nhạc/i }))
  })
  expect(await screen.findByRole('button', { name: /Xem nhanh/i })).toBeTruthy()

  await act(async () => {
    location.hash = '#/sua'
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
  expect(await screen.findByLabelText('Tiêu đề')).toBeTruthy()

  await act(async () => {
    location.hash = '#/'
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
  expect(await screen.findByRole('button', { name: /Mở sách & bật nhạc/i })).toBeTruthy()
})

test('khi IndexedDB bị chặn ở trình duyệt riêng tư, người xem sách vẫn đọc bình thường không hiện lỗi lưu nháp', async () => {
  const loadSpy = vi.spyOn(bookStore, 'load').mockRejectedValue(new Error('SecurityError'))
  location.hash = '#/xem'
  render(<App />)

  expect(await screen.findByRole('button', { name: /Xem nhanh/i })).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
  loadSpy.mockRestore()
})
