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

test('bỏ thanh nút category và hiển thị full màn hình 100% ở chế độ mobile dọc', () => {
  const prevW = window.innerWidth
  const prevH = window.innerHeight
  window.innerWidth = 390
  window.innerHeight = 844

  const { container } = render(<ViewerWithMusic />)
  expect(screen.queryByRole('navigation', { name: 'Mục lục chương' })).toBeNull()

  const stage = container.querySelector('.book-stage') as HTMLElement
  expect(stage.style.width).toBe('390px')
  expect(stage.style.height).toBe('844px')

  window.innerWidth = prevW
  window.innerHeight = prevH
})

test('ở chế độ mobile dọc, lật sang trang 2 rồi lật ngược lại về trang 1 hoạt động bình thường', async () => {
  const prevW = window.innerWidth
  const prevH = window.innerHeight
  window.innerWidth = 390
  window.innerHeight = 844
  let queue: FrameRequestCallback[] = []
  let nowMs = 0
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => queue.push(cb))
  const wSpy = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(390)
  const hSpy = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(844)

  const flushFrames = async () => {
    await act(async () => {
      for (let step = 0; step < 30; step++) {
        nowMs += 80
        const batch = queue
        queue = []
        for (const cb of batch) cb(nowMs)
      }
    })
  }

  const { container } = render(<ViewerWithMusic />)
  await flushFrames()
  expect(container.querySelector('.page-counter')?.textContent).toBe('1 / 35')

  fireEvent.click(screen.getByRole('button', { name: 'Trang sau' }))
  await flushFrames()
  expect(container.querySelector('.page-counter')?.textContent).toBe('2 / 35')

  fireEvent.click(screen.getByRole('button', { name: 'Trang trước' }))
  await flushFrames()
  expect(container.querySelector('.page-counter')?.textContent).toBe('1 / 35')

  wSpy.mockRestore()
  hSpy.mockRestore()
  window.innerWidth = prevW
  window.innerHeight = prevH
  vi.unstubAllGlobals()
})

test('nút Xem nhanh tự động lật hết 30 trang trong khoảng 25 giây và tự dừng ở trang cuối', async () => {
  vi.useFakeTimers()
  const prevW = window.innerWidth
  const prevH = window.innerHeight
  window.innerWidth = 390
  window.innerHeight = 844
  let queue: FrameRequestCallback[] = []
  let nowMs = 0
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => queue.push(cb))
  const wSpy = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(390)
  const hSpy = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(844)

  const { container } = render(<ViewerWithMusic />)
  const quickBtn = screen.getByRole('button', { name: /Xem nhanh/i })
  expect(quickBtn.getAttribute('aria-pressed')).toBe('false')

  fireEvent.click(quickBtn)
  expect(quickBtn.getAttribute('aria-pressed')).toBe('true')

  for (let tick = 0; tick < 52; tick++) {
    await act(async () => {
      vi.advanceTimersByTime(500)
      for (let f = 0; f < 10; f++) {
        nowMs += 80
        const batch = queue
        queue = []
        for (const cb of batch) cb(nowMs)
      }
    })
  }

  expect(container.querySelector('.page-counter')?.textContent).toBe('35 / 35')
  expect(quickBtn.getAttribute('aria-pressed')).toBe('false')

  wSpy.mockRestore()
  hSpy.mockRestore()
  window.innerWidth = prevW
  window.innerHeight = prevH
  vi.useRealTimers()
  vi.unstubAllGlobals()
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

test('chạm ảnh ở sát góc phải trang mở Lightbox nhưng không làm StPageFlip tự lật sang trang sau', async () => {
  const prevW = window.innerWidth
  const prevH = window.innerHeight
  window.innerWidth = 390
  window.innerHeight = 844
  let queue: FrameRequestCallback[] = []
  let nowMs = 0
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => queue.push(cb))
  const wSpy = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(390)
  const hSpy = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(844)

  const { container } = render(<ViewerWithMusic />)
  const stfBlock = container.querySelector('.stf__block')!
  const rightCoverPhoto = container.querySelector('[data-slot-id="bia_anh2"]')!

  fireEvent.mouseDown(stfBlock, { clientX: 380, clientY: 10 })
  fireEvent.pointerDown(rightCoverPhoto, { clientX: 380, clientY: 10 })
  fireEvent.pointerUp(rightCoverPhoto, { clientX: 380, clientY: 10 })
  fireEvent.mouseUp(window, { clientX: 380, clientY: 10 })

  await act(async () => {
    for (let step = 0; step < 30; step++) {
      nowMs += 100
      const batch = queue
      queue = []
      for (const cb of batch) cb(nowMs)
    }
  })

  expect(screen.getByRole('dialog')).toBeTruthy()
  expect(container.querySelector('.page-counter')?.textContent).toBe('1 / 35')

  wSpy.mockRestore()
  hSpy.mockRestore()
  window.innerWidth = prevW
  window.innerHeight = prevH
  vi.unstubAllGlobals()
})

test('vuốt ngang trong Lightbox trên điện thoại chuyển sang ảnh kế tiếp', () => {
  const { container } = render(<ViewerWithMusic />)
  const firstCoverPhoto = container.querySelector('[data-slot-id="bia_anh1"]')!
  fireEvent.pointerDown(firstCoverPhoto, { clientX: 100, clientY: 100 })
  fireEvent.pointerUp(firstCoverPhoto, { clientX: 101, clientY: 101 })

  const stage = screen.getByRole('dialog').querySelector('.lightbox-stage')!
  expect(screen.getByRole('dialog').textContent).toContain('1 / 2')

  fireEvent.pointerDown(stage, { clientX: 260, clientY: 200 })
  fireEvent.pointerUp(stage, { clientX: 140, clientY: 204 })
  expect(screen.getByRole('dialog').textContent).toContain('2 / 2')
})

test('ẩn nút Toàn màn hình trên iPhone Safari khi trình duyệt không hỗ trợ requestFullscreen', () => {
  const orig = document.documentElement.requestFullscreen
  Object.defineProperty(document.documentElement, 'requestFullscreen', { value: undefined, configurable: true })
  render(<ViewerWithMusic />)
  expect(screen.queryByRole('button', { name: /Toàn màn hình/i })).toBeNull()
  Object.defineProperty(document.documentElement, 'requestFullscreen', { value: orig, configurable: true })
})

test('hiển thị đa lớp hiệu ứng lãng mạn (bokeh, cánh hoa, thả tim khi chạm và pháo sao khi lật trang)', async () => {
  let queue: FrameRequestCallback[] = []
  let nowMs = 0
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => queue.push(cb))
  const wSpy = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(390)
  const hSpy = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(844)

  const { container } = render(<ViewerWithMusic />)
  expect(container.querySelector('.romantic-fx')).toBeTruthy()
  expect(container.querySelectorAll('.fx-bokeh').length).toBeGreaterThanOrEqual(5)
  expect(container.querySelectorAll('.fx-petal').length).toBeGreaterThanOrEqual(16)

  const viewer = container.querySelector('.viewer')!
  fireEvent.pointerDown(viewer, { clientX: 160, clientY: 240 })
  expect(container.querySelector('.tap-heart')).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: 'Trang sau' }))
  await act(async () => {
    for (let step = 0; step < 25; step++) {
      nowMs += 80
      const batch = queue
      queue = []
      for (const cb of batch) cb(nowMs)
    }
  })
  expect(container.querySelector('.flip-sparkle')).toBeTruthy()

  wSpy.mockRestore()
  hSpy.mockRestore()
  vi.unstubAllGlobals()
})
