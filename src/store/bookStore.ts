import { openDB, type IDBPDatabase } from 'idb'
import type { BookData } from '../template/types'

export interface BookStore {
  load(): Promise<BookData | undefined>
  save(d: BookData): Promise<void>
  putPhoto(b: Blob): Promise<string>
  getPhoto(id: string): Promise<Blob | undefined>
  clear(): Promise<void>
}

let db: Promise<IDBPDatabase> | undefined
const open = () => (db ??= openDB('sach-lat', 1, {
  upgrade(d) {
    d.createObjectStore('book')
    d.createObjectStore('photos')
  },
}))

export const bookStore: BookStore = {
  load: async () => (await open()).get('book', 'draft'),
  save: async d => { await (await open()).put('book', d, 'draft') },
  putPhoto: async b => {
    const id = crypto.randomUUID()
    await (await open()).put('photos', b, id)
    return id
  },
  getPhoto: async id => (await open()).get('photos', id),
  clear: async () => {
    const d = await open()
    await Promise.all([d.clear('book'), d.clear('photos')])
  },
}
