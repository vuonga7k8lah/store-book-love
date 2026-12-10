import { useEffect, useRef } from 'react'

export type LightboxMedia = {
  slotId: string
  photoId: string
  src: string
  videoSrc?: string
  label: string
}

type Props = {
  items: LightboxMedia[]
  index: number
  pageTitle: string
  onIndex: (next: number) => void
  onClose: () => void
}

export function Lightbox({ items, index, pageTitle, onIndex, onClose }: Props) {
  const item = items[index]
  const total = items.length
  const swipeRef = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowLeft' && total > 1) onIndex((index - 1 + total) % total)
      else if (e.key === 'ArrowRight' && total > 1) onIndex((index + 1) % total)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, total, onClose, onIndex])

  if (!item) return null

  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={pageTitle}
      onClick={onClose}
    >
      <div className="lightbox-card" onClick={e => e.stopPropagation()}>
        <div className="lightbox-top">
          <div className="lightbox-title">
            <strong>{pageTitle}</strong>
            <span>{index + 1} / {total}</span>
          </div>
          <button type="button" className="lightbox-close" onClick={onClose} aria-label="Đóng ảnh phóng to">✕</button>
        </div>

        <div
          className="lightbox-stage"
          onPointerDown={e => {
            swipeRef.current = { x: e.clientX, y: e.clientY }
          }}
          onPointerUp={e => {
            const s = swipeRef.current
            swipeRef.current = null
            if (!s || total <= 1) return
            const dx = e.clientX - s.x
            const dy = e.clientY - s.y
            if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
              onIndex(dx < 0 ? (index + 1) % total : (index - 1 + total) % total)
            }
          }}
        >
          {total > 1 && (
            <button
              type="button"
              className="lightbox-arrow prev"
              onClick={() => onIndex((index - 1 + total) % total)}
              aria-label="Ảnh trước"
            >
              ‹
            </button>
          )}
          {item.videoSrc ? (
            <video src={item.videoSrc} poster={item.src} controls autoPlay loop playsInline className="lightbox-media" />
          ) : (
            <img src={item.src} alt={item.label} className="lightbox-media" />
          )}
          {total > 1 && (
            <button
              type="button"
              className="lightbox-arrow next"
              onClick={() => onIndex((index + 1) % total)}
              aria-label="Ảnh sau"
            >
              ›
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
