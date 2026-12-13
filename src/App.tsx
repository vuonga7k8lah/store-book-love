import { useEffect, useRef, useState } from 'react'
import { BookViewer } from './book/BookViewer'
import { RomanticEffects, type HeartBurst } from './book/RomanticEffects'
import { useMusic, type MusicController } from './book/useMusic'
import { Editor } from './editor/Editor'
import { bookStore } from './store/bookStore'
import { SAVE_ERROR, useBook } from './store/useBook'
import { scrapbook } from './template/scrapbook'
import './app.css'

function GiftCard({ onOpen }: { onOpen: (withMusic: boolean) => void }) {
  const [bursts, setBursts] = useState<HeartBurst[]>([])
  const seq = useRef(0)
  return (
    <section
      className="gift-screen"
      onPointerDown={e => {
        const id = ++seq.current
        setBursts(b => [...b.slice(-6), { id, x: e.clientX, y: e.clientY }])
        window.setTimeout(() => setBursts(b => b.filter(x => x.id !== id)), 950)
      }}
    >
      <RomanticEffects bursts={bursts} />
      <div className="gift-card">
        <div className="wax-seal" aria-hidden="true">V ♥ H</div>
        <span className="gift-kicker">Món quà kỷ niệm 3 năm yêu nhau</span>
        <h1 className="gift-title">Gửi vợ yêu Phạm Hạnh</h1>
        <p className="gift-dates">17.12.2023 — 17.12.2026</p>
        <div className="gift-polaroids" aria-hidden="true">
          <img src="/media/photos/m072.webp" alt="" className="gift-thumb tilt-left" />
          <img src="/media/photos/m091.webp" alt="" className="gift-thumb tilt-right" />
        </div>
        <p className="gift-message">
          1.096 ngày đi từ ánh mắt đầu tiên, những cung đường chạy bên nhau, lễ dạm ngõ, lễ ăn hỏi đến ngày mình chính thức thành vợ chồng.
          Chồng gói trọn 98 khoảnh khắc thương nhớ của hai đứa vào cuốn sách nhỏ này tặng bé.
        </p>
        <div className="gift-actions">
          <button type="button" className="btn primary gift-main-btn" onClick={() => onOpen(true)}>
            Mở sách & bật nhạc ♪
          </button>
          <button type="button" className="btn gift-sub-btn" onClick={() => onOpen(false)}>
            Mở không bật nhạc
          </button>
        </div>
        <p className="gift-hint">Mẹo nhỏ: Vuốt để lật trang, hoặc chạm nhẹ vào bất kỳ tấm ảnh nào để phóng to nhé vợ ♥</p>
      </div>
      <a className="edit-subtle" href="#/sua">✎ Chỉnh sửa lời nhắn</a>
    </section>
  )
}

function GiftBookView({ music, onBackCard }: { music: MusicController; onBackCard?: () => void }) {
  const { data, photoUrl, videoUrl, error } = useBook(scrapbook, bookStore)
  return (
    <div className="book-screen">
      <div className="top-bar">
        {onBackCard ? (
          <button type="button" className="btn subtle-btn" aria-label="Thiệp mở đầu" onClick={onBackCard}>← Thiệp</button>
        ) : (
          <a className="btn subtle-btn" aria-label="Thiệp mở đầu" href="#/">← Thiệp</a>
        )}
        <span className="couple-badge">Hùng Vương ♥ Phạm Hạnh</span>
        <a className="btn subtle-btn edit-icon-btn" aria-label="Sửa sách" href="#/sua">
          <span aria-hidden="true">✎</span>
          <span className="desktop-only">Sửa</span>
        </a>
      </div>
      {error && error !== SAVE_ERROR && <p role="alert">{error}</p>}
      {data && (
        <BookViewer
          template={scrapbook}
          data={data}
          photoUrl={photoUrl}
          videoUrl={videoUrl}
          music={music}
        />
      )}
    </div>
  )
}

export function App() {
  const [route, setRoute] = useState(location.hash)
  const [opened, setOpened] = useState(false)
  const music = useMusic('/music/mot-doi.mp3')

  useEffect(() => {
    const on = () => {
      setRoute(location.hash)
      if (location.hash === '' || location.hash === '#/') setOpened(false)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  const handleOpenGift = (withMusic: boolean) => {
    setOpened(true)
    if (withMusic) void music.play()
  }

  return (
    <main className="app">
      {route === '#/sua' ? (
        <Editor template={scrapbook} store={bookStore} />
      ) : route === '#/xem' ? (
        <GiftBookView music={music} />
      ) : opened ? (
        <GiftBookView music={music} onBackCard={() => setOpened(false)} />
      ) : (
        <GiftCard onOpen={handleOpenGift} />
      )}
    </main>
  )
}
