import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PageFlip } from 'page-flip'
import { visiblePages, type BookData, type PageProps, type PhotoValue, type Template } from '../template/types'
import { Lightbox, type LightboxMedia } from './Lightbox'
import { RomanticEffects, type HeartBurst } from './RomanticEffects'
import type { MusicController } from './useMusic'
import './viewer.css'

type Props = {
  template: Template
  data: BookData
  photoUrl: PageProps['photoUrl']
  videoUrl?: PageProps['videoUrl']
  music?: MusicController
}

type FlipPoint = { x: number; y: number }

type RawPageFlip = PageFlip & {
  isUserTouch: boolean
  isUserMove: boolean
  userStop: (pos: FlipPoint, isSwipe?: boolean) => void
}

const QUICK_VIEW_TOTAL_MS = 25_000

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

export function BookViewer({ template, data, photoUrl, videoUrl, music }: Props) {
  const pages = visiblePages(template, data)
  const host = useRef<HTMLDivElement>(null)
  const flip = useRef<PageFlip | null>(null)
  const index = useRef(0)
  const [pageIdx, setPageIdx] = useState(0)
  const [flipSeq, setFlipSeq] = useState(0)
  const [quickView, setQuickView] = useState(false)
  const [bursts, setBursts] = useState<HeartBurst[]>([])
  const burstSeq = useRef(0)
  const lastTrailAt = useRef(0)
  const downRef = useRef<{ x: number; y: number; t: number } | null>(null)
  const suppressTapFlip = useRef(false)
  const [zoom, setZoom] = useState<{ items: LightboxMedia[]; index: number; pageTitle: string } | null>(null)
  const { w, h } = useViewport()

  // page-flip tự di chuyển DOM, nên trang do mình tạo và React render vào qua portal.
  const ids = pages.map(p => p.id).join()
  const nodes = useMemo(() => ids.split(',').map(() => {
    const el = document.createElement('div')
    el.className = 'leaf'
    return el
  }), [ids])

  const landscape = w > h && w >= 720
  const pageW = landscape
    ? Math.max(220, Math.floor(Math.min((w - 24) / 2, (h - 128) * 0.75)))
    : Math.max(220, w)
  const pageH = landscape
    ? Math.floor(pageW / 0.75)
    : Math.max(320, h)
  const stageW = pageW * (landscape ? 2 : 1)
  const canFullscreen = typeof document !== 'undefined' && typeof document.documentElement?.requestFullscreen === 'function'

  useEffect(() => {
    const root = document.createElement('div')
    host.current!.appendChild(root)
    // ponytail: disableFlipByClick must remain false because StPageFlip@2.0.7 computes boundsRect.left = -pageWidth
    // in portrait mode, making isPointOnCorners({x:10,y:1}) return false and breaking flipPrev() & right-swipe.
    const book = new PageFlip(root, {
      width: pageW,
      height: pageH,
      size: 'fixed',
      showCover: true,
      usePortrait: true,
      flippingTime: 480,
      maxShadowOpacity: 0.4,
      mobileScrollSupport: false,
      disableFlipByClick: false,
      startPage: index.current,
    })

    const rawBook = book as RawPageFlip
    const origUserStop = rawBook.userStop.bind(rawBook)
    rawBook.userStop = (pos, isSwipe) => {
      if (!isSwipe && !rawBook.isUserMove) {
        const inCenterZone = pos && pos.x >= stageW * 0.18 && pos.x <= stageW * 0.82
        if (suppressTapFlip.current || inCenterZone) {
          suppressTapFlip.current = false
          rawBook.isUserTouch = false
          return
        }
      }
      origUserStop(pos, isSwipe)
    }

    book.loadFromHTML(nodes)
    book.on('flip', e => {
      const next = Number(e.data) || 0
      index.current = next
      setPageIdx(next)
      setFlipSeq(s => s + 1)
      if (next >= pages.length - 1) setQuickView(false)
    })
    flip.current = book
    return () => {
      stopLoop(book)
      book.destroy()
      flip.current = null
    }
  }, [nodes, pageW, pageH, stageW, pages.length])

  useEffect(() => {
    if (!quickView) return
    const totalFlips = landscape
      ? Math.max(1, Math.ceil((pages.length - 1) / 2))
      : Math.max(1, pages.length - 1)
    const stepMs = Math.max(250, Math.floor(QUICK_VIEW_TOTAL_MS / totalFlips))
    const timer = window.setInterval(() => {
      if (!flip.current || index.current >= pages.length - 1) {
        setQuickView(false)
        return
      }
      flip.current.flipNext()
    }, stepMs)
    return () => window.clearInterval(timer)
  }, [quickView, landscape, pages.length])

  const visibleIndices = useMemo(() => {
    if (landscape && pageIdx > 0 && pageIdx < pages.length - 1) {
      const left = pageIdx % 2 === 1 ? pageIdx : pageIdx - 1
      const right = Math.min(pages.length - 1, left + 1)
      return left === right ? [left] : [left, right]
    }
    return [pageIdx]
  }, [landscape, pageIdx, pages.length])

  const counterLabel =
    visibleIndices.length === 2
      ? `${visibleIndices[0] + 1}–${visibleIndices[1] + 1} / ${pages.length}`
      : `${pageIdx + 1} / ${pages.length}`

  const toggleQuickView = () => {
    if (quickView) {
      setQuickView(false)
      return
    }
    if (pages.length <= 1) return
    if (index.current >= pages.length - 1) {
      index.current = 0
      setPageIdx(0)
      flip.current?.turnToPage(0)
    }
    setQuickView(true)
  }

  const openSlotLightbox = (slotId: string) => {
    const ownerPage = pages.find(pg => pg.slots.some(s => s.id === slotId))
    if (!ownerPage) return
    const items: LightboxMedia[] = []
    for (const s of ownerPage.slots) {
      if (s.kind !== 'photo') continue
      const pv = data.values[s.id] as PhotoValue | undefined
      const src = pv && photoUrl(pv.photoId)
      if (!pv || !src) continue
      items.push({
        slotId: s.id,
        photoId: pv.photoId,
        src,
        videoSrc: videoUrl?.(pv.photoId),
        label: s.label,
      })
    }
    const clickedIdx = items.findIndex(it => it.slotId === slotId)
    if (clickedIdx >= 0) {
      setQuickView(false)
      setZoom({ items, index: clickedIdx, pageTitle: ownerPage.title })
    }
  }

  const spawnHeart = (x: number, y: number) => {
    const id = ++burstSeq.current
    setBursts(prev => [...prev.slice(-10), { id, x, y }])
    window.setTimeout(() => {
      setBursts(prev => prev.filter(item => item.id !== id))
    }, 950)
  }

  return (
    <div
      className={`viewer${landscape ? ' is-landscape' : ' is-mobile-full'}`}
      onPointerDown={e => spawnHeart(e.clientX, e.clientY)}
      onPointerMove={e => {
        if (e.buttons === 0 && e.pointerType === 'mouse') return
        const now = performance.now()
        if (now - lastTrailAt.current > 130) {
          lastTrailAt.current = now
          spawnHeart(e.clientX, e.clientY)
        }
      }}
    >
      <RomanticEffects bursts={bursts} musicPlaying={music?.playing} flipKey={flipSeq} />
      <div
        ref={host}
        className="book-stage"
        style={{ width: stageW, height: pageH }}
      />

      <div className="viewer-nav">
        <button
          type="button"
          className="nav-step"
          onClick={() => { setQuickView(false); flip.current?.flipPrev() }}
          aria-label="Trang trước"
        >
          ‹
        </button>
        <span className="page-counter" aria-live="polite">{counterLabel}</span>
        <button
          type="button"
          className={`quick-btn${quickView ? ' on' : ''}`}
          aria-label="Xem nhanh"
          aria-pressed={quickView}
          onClick={toggleQuickView}
        >
          {quickView ? '⏸ Dừng' : '▶ Xem nhanh'}
        </button>
        {music && (
          <button
            type="button"
            className={`music-btn${music.playing ? ' on' : ''}`}
            aria-label="Nhạc Một Đời"
            aria-pressed={music.playing}
            onClick={music.toggle}
          >
            <span className="music-disc" aria-hidden="true">♪</span>
            <span>Một Đời</span>
          </button>
        )}
        {canFullscreen && (
          <button
            type="button"
            className="nav-full"
            aria-label="Toàn màn hình"
            onClick={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()}
          >
            Toàn màn hình
          </button>
        )}
        <button
          type="button"
          className="nav-step"
          onClick={() => { setQuickView(false); flip.current?.flipNext() }}
          aria-label="Trang sau"
        >
          ›
        </button>
      </div>

      {music?.notice && (
        <div className="music-notice" role="status">
          <span>{music.notice}</span>
          <label className="btn music-pick">
            Chọn file .mp3
            <input
              type="file"
              accept="audio/*"
              hidden
              onChange={e => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (f) void music.pickLocalFile(f)
              }}
            />
          </label>
          <button type="button" className="music-dismiss" onClick={music.clearNotice} aria-label="Đóng thông báo nhạc">✕</button>
        </div>
      )}

      {pages.map((p, i) => createPortal(
        <div
          className="page-box"
          onPointerDownCapture={e => {
            downRef.current = { x: e.clientX, y: e.clientY, t: performance.now() }
          }}
          onPointerUpCapture={e => {
            const d = downRef.current
            downRef.current = null
            if (!d) return
            const target = e.target as Element | null
            if (target?.closest('button, a')) return
            const dist = Math.hypot(e.clientX - d.x, e.clientY - d.y)
            const dt = performance.now() - d.t
            if (dist < 8 && dt < 300) {
              const slotEl = target?.closest('[data-slot-id]')
              const slotId = slotEl?.getAttribute('data-slot-id')
              if (slotId && slotEl?.getAttribute('data-photo-id')) {
                suppressTapFlip.current = true
                if (flip.current) (flip.current as RawPageFlip).isUserTouch = false
                setTimeout(() => { suppressTapFlip.current = false }, 350)
                openSlotLightbox(slotId)
              }
            }
          }}
        >
          <p.Component
            values={data.values}
            photoUrl={photoUrl}
            videoUrl={videoUrl}
            music={music ? { playing: music.playing, toggle: music.toggle } : undefined}
          />
        </div>,
        nodes[i],
        p.id,
      ))}

      {zoom && (
        <Lightbox
          items={zoom.items}
          index={zoom.index}
          pageTitle={zoom.pageTitle}
          onIndex={next => setZoom(z => (z ? { ...z, index: next } : null))}
          onClose={() => setZoom(null)}
        />
      )}
    </div>
  )
}
