import { useEffect, useState } from 'react'
import { BookViewer } from './book/BookViewer'
import { Editor } from './editor/Editor'
import { bookStore } from './store/bookStore'
import { useBook } from './store/useBook'
import { scrapbook } from './template/scrapbook'
import { emptyBook } from './template/types'
import './app.css'

const demo = emptyBook(scrapbook)

function Home() {
  return (
    <div className="home">
      <h1>Sách lật hành trình yêu</h1>
      <p>Chọn ảnh, viết vài dòng, và có ngay một cuốn sách lật của hai người. Miễn phí, ảnh chỉ nằm trên máy bạn.</p>
      <p>Bản nháp lưu trong trình duyệt này. Xoá dữ liệu trình duyệt hoặc lâu không mở lại có thể làm mất.</p>
      <h2>Mẫu: {scrapbook.name}</h2>
      <a className="btn primary" href="#/sua">Làm sách của mình</a>
      <a className="btn" href="#/demo">Xem sách mẫu</a>
    </div>
  )
}

function MyBook() {
  const { data, photoUrl, error } = useBook(scrapbook, bookStore)
  return (
    <>
      <div className="bar"><a className="btn" href="#/sua">← Sửa sách</a></div>
      {error && <p role="alert">{error}</p>}
      {data && <BookViewer template={scrapbook} data={data} photoUrl={photoUrl} />}
    </>
  )
}

export function App() {
  const [route, setRoute] = useState(location.hash)
  useEffect(() => {
    const on = () => setRoute(location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])

  return (
    <main className="app">
      {route === '#/sua' ? <Editor template={scrapbook} store={bookStore} />
        : route === '#/xem' ? <MyBook />
          : route === '#/demo' ? (
            <>
              <div className="bar"><a className="btn" href="#/">← Trang chủ</a></div>
              <BookViewer template={scrapbook} data={demo} photoUrl={() => undefined} />
            </>
          ) : <Home />}
    </main>
  )
}
