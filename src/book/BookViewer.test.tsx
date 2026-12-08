import { render } from '@testing-library/react'
import { BookViewer } from './BookViewer'
import { scrapbook } from '../template/scrapbook'
import { emptyBook } from '../template/types'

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
