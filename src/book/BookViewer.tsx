import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PageFlip } from 'page-flip'
import { visiblePages, type BookData, type PageProps, type PhotoValue, type Template } from '../template/types'
import { Lightbox, type LightboxMedia } from './Lightbox'
import type { MusicController } from './useMusic'
import './viewer.css'

type Props = {
  template: Template
  data: BookData
  photoUrl: PageProps['photoUrl']
  videoUrl?: PageProps['videoUrl']
  music?: MusicController
}

type RawPageFlip = PageFlip & {
  isUserTouch: boolean
  isUserMove: boolean
  userStop: (pos: unknown, isSwipe?: boolean) => void
}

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
  const [preferredChapter, setPreferredChapter] = useState<string | null>(null)
  const downRef = useRef<{ x: number; y: number; t: number } | null>(null)
  const suppressTapFlip = useRef(false)
  const activePillRef = useRef<HTMLButtonElement | null>(null)
  const [zoom, setZoom] = useState<{ items: LightboxMedia[]; index: number; pageTitle: string } | null>(null)
  const { w, h } = useViewport()

  // page-flip tự di chuyển DOM, nên trang do mình tạo và React render vào qua portal.
  const ids = pages.map(p => p.id).join()
  const nodes = useMemo(() => ids.split(',').map(() => {
    const el = document.createElement('div')
    el.className = 'leaf'
    return el
  }), [ids])

  const hasChapters = Boolean(template.chapters?.length)
  const landscape = w > h && w >= 720
  const chromeH = hasChapters ? (landscape ? 182 : 146) : 124
  const padX = w < 480 ? 12 : 24
  const pageW = Math.max(220, Math.floor(Math.min((w - padX) / (landscape ? 2 : 1), (h - chromeH) * 0.75)))
  const pageH = Math.floor(pageW / 0.75)
  const canFullscreen = typeof document !== 'undefined' && typeof document.documentElement?.requestFullscreen === 'function'

  useEffect(() => {
    const root = document.createElement('div')
    host.current!.appendChild(root)
    const book = new PageFlip(root, {
      width: pageW,
      height: pageH,
      size: 'fixed',
      showCover: true,
      usePortrait: true,
      maxShadowOpacity: 0.4,
      mobileScrollSupport: false,
      disableFlipByClick: true,
      startPage: index.current,
    })

    const rawBook = book as RawPageFlip
    const origUserStop = rawBook.userStop.bind(rawBook)
    rawBook.userStop = (pos, isSwipe) => {
      if (suppressTapFlip.current && !rawBook.isUserMove) {
        suppressTapFlip.current = false
        rawBook.isUserTouch = false
        return
      }
      origUserStop(pos, isSwipe)
    }

    book.loadFromHTML(nodes)
    book.on('flip', e => {
      const next = Number(e.data) || 0
      index.current = next
      setPageIdx(next)
    })
    flip.current = book
    return () => {
      stopLoop(book)
      book.destroy()
      flip.current = null
    }
  }, [nodes, pageW, pageH])

  const chapterStarts = useMemo(() => {
    if (!template.chapters) return []
    return template.chapters
      .map(ch => ({ ...ch, startIndex: pages.findIndex(p => p.chapterId === ch.id) }))
      .filter(ch => ch.startIndex >= 0)
  }, [template.chapters, pages])

  const visibleIndices = useMemo(() => {
    if (landscape && pageIdx > 0 && pageIdx < pages.length - 1) {
      const left = pageIdx % 2 === 1 ? pageIdx : pageIdx - 1
      const right = Math.min(pages.length - 1, left + 1)
      return left === right ? [left] : [left, right]
    }
    return [pageIdx]
  }, [landscape, pageIdx, pages.length])

  const visibleChapters = visibleIndices.map(idx => pages[idx]?.chapterId).filter(Boolean) as string[]
  const activeChapterId =
    (preferredChapter && visibleChapters.includes(preferredChapter) ? preferredChapter : undefined)
    ?? visibleChapters.at(-1)
    ?? chapterStarts[0]?.id

  useEffect(() => {
    activePillRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [activeChapterId])

  const counterLabel =
    visibleIndices.length === 2
      ? `${visibleIndices[0] + 1}–${visibleIndices[1] + 1} / ${pages.length}`
      : `${pageIdx + 1} / ${pages.length}`

  const jumpToChapter = (chapterId: string, target: number) => {
    const clamped = Math.max(0, Math.min(pages.length - 1, target))
    setPreferredChapter(chapterId)
    index.current = clamped
    setPageIdx(clamped)
    flip.current?.turnToPage(clamped)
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
      setZoom({ items, index: clickedIdx, pageTitle: ownerPage.title })
    }
  }

  return (
    <div className="viewer">
      {chapterStarts.length > 0 && (
        <nav className="chapter-bar" aria-label="Mục lục chương">
          {chapterStarts.map(ch => {
            const active = ch.id === activeChapterId
            return (
              <button
                key={ch.id}
                ref={active ? activePillRef : undefined}
                type="button"
                className={`chapter-pill${active ? ' active' : ''}`}
                aria-current={active ? 'step' : undefined}
                onClick={() => jumpToChapter(ch.id, ch.startIndex)}
              >
                {ch.label}
              </button>
            )
          })}
        </nav>
      )}

      <div
        ref={host}
        className="book-stage"
        style={{ width: pageW * (landscape ? 2 : 1), height: pageH }}
      />

      <div className="viewer-nav">
        <button type="button" className="nav-step" onClick={() => { setPreferredChapter(null); flip.current?.flipPrev() }} aria-label="Trang trước">‹</button>
        <span className="page-counter" aria-live="polite">{counterLabel}</span>
        {music && (
          <button
            type="button"
            className={`music-btn${music.playing ? ' on' : ''}`}
            aria-label="Nhạc Một Đời"
            aria-pressed={music.playing}
            onClick={music.toggle}
          >
            <span className="music-disc" aria-hidden="true">♪</span>
            <span>{music.playing ? 'Một Đời' : 'Một Đời'}</span>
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
        <button type="button" className="nav-step" onClick={() => { setPreferredChapter(null); flip.current?.flipNext() }} aria-label="Trang sau">›</button>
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
