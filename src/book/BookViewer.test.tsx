import { act, fireEvent, render, screen } from '@testing-library/react'
import { BookViewer } from './BookViewer'
import { useMusic } from './useMusic'
import { scrapbook } from '../template/scrapbook'
import { emptyBook, initialBook } from '../template/types'

function ViewerWithMusic() {
  const music = useMusic('/music/mot-doi.mp3')
  const data = initialBook(scrapbook)
  return (
    <BookViewer
      template={scrapbook}
      data={data}
      photoUrl={id => scrapbook.presetPhotos?.[id]}
      videoUrl={id => scrapbook.presetVideos?.[id]}
      music={music}
    />
  )
}

test('rời trang thì vòng vẽ của page-flip dừng hẳn', async () => {
  let queue: FrameRequestCallback[] = []
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => queue.push(cb))
  const frame = async () => {
    const now = queue
    queue = []
    for (const cb of now) { cb(0); await Promise.resolve() }
  }
  const view = render(<BookViewer template={scrapbook} data={emptyBook(scrapbook)} photoUrl={() => undefined} />)
  await frame()
  expect(queue.length).toBeGreaterThan(0)
  view.unmount()
  await frame()
  await frame()
  expect(queue).toHaveLength(0)
  vi.unstubAllGlobals()
})

test('hiển thị thanh mục lục đủ các chương và bấm chương chuyển trạng thái chương đang xem', () => {
  render(<ViewerWithMusic />)
  const nav = screen.getByRole('navigation', { name: 'Mục lục chương' })
  expect(nav.textContent).toContain('Đời thường')
  expect(nav.textContent).toContain('Marathon')
  expect(nav.textContent).toContain('Về một nhà')
  expect(nav.textContent).toContain('Một Đời')

  const btn = screen.getByRole('button', { name: 'Về một nhà' })
  expect(btn.getAttribute('aria-current')).toBeNull()
  fireEvent.click(btn)
  expect(btn.getAttribute('aria-current')).toBe('step')
})

test('chạm nhẹ vào khung ảnh mở Lightbox, duyệt ảnh kế tiếp trong trang và đóng bằng Escape', () => {
  const { container } = render(<ViewerWithMusic />)
  const firstCoverPhoto = container.querySelector('[data-slot-id="bia_anh1"]')!
  expect(firstCoverPhoto).toBeTruthy()

  fireEvent.pointerDown(firstCoverPhoto, { clientX: 100, clientY: 100 })
  fireEvent.pointerUp(firstCoverPhoto, { clientX: 102, clientY: 101 })

  const dialog = screen.getByRole('dialog')
  expect(dialog.textContent).toContain('1 / 2')
  expect(dialog.querySelector('img')?.getAttribute('src')).toContain('m072.webp')

  fireEvent.click(screen.getByRole('button', { name: 'Ảnh sau' }))
  expect(dialog.textContent).toContain('2 / 2')
  expect(dialog.querySelector('img')?.getAttribute('src')).toContain('m091.webp')

  fireEvent.keyDown(window, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('kéo vuốt từ 8px trở lên để lật trang thì không mở Lightbox', () => {
  const { container } = render(<ViewerWithMusic />)
  const firstCoverPhoto = container.querySelector('[data-slot-id="bia_anh1"]')!

  fireEvent.pointerDown(firstCoverPhoto, { clientX: 200, clientY: 100 })
  fireEvent.pointerUp(firstCoverPhoto, { clientX: 120, clientY: 100 })

  expect(screen.queryByRole('dialog')).toBeNull()
})

test('bấm nút nhạc khi thiếu file mp3 không văng lỗi và hiện hướng dẫn chọn file tiếng Việt', async () => {
  const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('NotSupportedError'))
  render(<ViewerWithMusic />)

  const musicBtn = screen.getByRole('button', { name: /Nhạc Một Đời/i })
  await act(async () => {
    fireEvent.click(musicBtn)
  })

  expect(screen.getByRole('status').textContent).toContain('mot-doi.mp3')
  expect(musicBtn.getAttribute('aria-pressed')).toBe('false')
  playSpy.mockRestore()
})
