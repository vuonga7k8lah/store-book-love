import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PageFlip } from 'page-flip'
import { visiblePages, type BookData, type PageProps, type Template } from '../template/types'
import './viewer.css'

type Props = { template: Template; data: BookData; photoUrl: PageProps['photoUrl'] }

function useViewport() {
  const [size, setSize] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => {
    const on = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return size
}

// page-flip.destroy() không dừng vòng requestAnimationFrame của nó: chặn đúng lần hẹn khung hình kế tiếp.
function stopLoop(book: PageFlip) {
  book.getRender().render = () => {
    const raf = globalThis.requestAnimationFrame
    globalThis.requestAnimationFrame = () => 0
    queueMicrotask(() => { globalThis.requestAnimationFrame = raf })
  }
}

export function BookViewer({ template, data, photoUrl }: Props) {
  const pages = visiblePages(template, data)
  const host = useRef<HTMLDivElement>(null)
  const flip = useRef<PageFlip | null>(null)
  const index = useRef(0)
  const { w, h } = useViewport()

  // page-flip tự di chuyển DOM, nên trang do mình tạo và React render vào qua portal.
  const ids = pages.map(p => p.id).join()
  const nodes = useMemo(() => ids.split(',').map(() => {
    const el = document.createElement('div')
    el.className = 'leaf'
    return el
  }), [ids])

  const landscape = w > h
  const pageW = Math.floor(Math.min((w - 24) / (landscape ? 2 : 1), (h - 160) * 0.75))
  const pageH = Math.floor(pageW / 0.75)

  useEffect(() => {
    const root = document.createElement('div')
    host.current!.appendChild(root)
    const book = new PageFlip(root, {
      width: pageW, height: pageH, size: 'fixed', showCover: true, usePortrait: true,
      maxShadowOpacity: 0.4, mobileScrollSupport: false, startPage: index.current,
    })
    book.loadFromHTML(nodes)
    book.on('flip', e => { index.current = e.data as number })
    flip.current = book
    return () => {
      stopLoop(book)
      book.destroy()
      flip.current = null
    }
  }, [nodes, pageW, pageH])

  return (
    <div className="viewer">
      <div ref={host} style={{ width: pageW * (landscape ? 2 : 1), height: pageH }} />
      <div className="viewer-nav">
        <button onClick={() => flip.current?.flipPrev()} aria-label="Trang trước">‹</button>
        <button onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()}>Toàn màn hình</button>
        <button onClick={() => flip.current?.flipNext()} aria-label="Trang sau">›</button>
      </div>
      {pages.map((p, i) => createPortal(
        <div className="page-box"><p.Component values={data.values} photoUrl={photoUrl} /></div>, nodes[i], p.id,
      ))}
    </div>
  )
}
