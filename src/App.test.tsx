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

test('bấm Mở sách & bật nhạc sẽ phát nhạc và hiển thị cuốn sách lật 5 chương', async () => {
  const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  render(<App />)

  await act(async () => {
    fireEvent.click(await screen.findByRole('button', { name: /Mở sách & bật nhạc/i }))
  })

  expect(playSpy).toHaveBeenCalledTimes(1)
  expect(await screen.findByRole('navigation', { name: 'Mục lục chương' })).toBeTruthy()
  playSpy.mockRestore()
})

test('bấm Mở không bật nhạc sẽ mở thẳng vào sách mà không phát nhạc', async () => {
  const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  render(<App />)

  await act(async () => {
    fireEvent.click(await screen.findByRole('button', { name: /Mở không bật nhạc/i }))
  })

  expect(playSpy).not.toHaveBeenCalled()
  expect(await screen.findByRole('navigation', { name: 'Mục lục chương' })).toBeTruthy()
  playSpy.mockRestore()
})
