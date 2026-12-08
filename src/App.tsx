import { BookViewer } from './book/BookViewer'
import { scrapbook } from './template/scrapbook'
import { emptyBook } from './template/types'
import './app.css'

export function App() {
  return (
    <main className="app">
      <BookViewer template={scrapbook} data={emptyBook(scrapbook)} photoUrl={() => undefined} />
    </main>
  )
}
