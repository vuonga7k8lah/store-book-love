import { useCallback, useEffect, useRef, useState } from 'react'
import { initialBook, type BookData, type PhotoValue, type Template } from '../template/types'
import type { BookStore } from './bookStore'

export const SAVE_ERROR = 'Không lưu được bản nháp. Máy có thể hết chỗ hoặc đang duyệt riêng tư.'

export function useBook(template: Template, store: BookStore) {
  const [data, setData] = useState<BookData>()
  const [urls, setUrls] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const latest = useRef<BookData>(undefined)

  useEffect(() => {
    store.load()
      .catch(() => { setError(SAVE_ERROR); return undefined })
      .then(saved => {
        const base = initialBook(template)
        latest.current = saved ? { ...saved, values: { ...base.values, ...saved.values } } : base
        setData(latest.current)
      })
  }, [template, store])

  // Lưu ngay mỗi lần đổi để đóng tab không mất chữ.
  const update = useCallback((change: (d: BookData) => BookData) => {
    const next = change(latest.current!)
    latest.current = next
    setData(next)
    // Xin trình duyệt đừng tự xoá bản nháp (Safari xoá sau 7 ngày không ghé).
    navigator.storage?.persist?.().catch(() => {})
    store.save(next).then(() => setError(e => (e === SAVE_ERROR ? '' : e)), () => setError(SAVE_ERROR))
  }, [store])

  useEffect(() => {
    for (const v of Object.values(data?.values ?? {})) {
      if (typeof v !== 'object' || Array.isArray(v)) continue
      const { photoId } = v as PhotoValue
      if (template.presetPhotos?.[photoId] || urls[photoId] !== undefined) continue
      store.getPhoto(photoId).then(
        blob => blob && setUrls(u => (u[photoId] ? u : { ...u, [photoId]: URL.createObjectURL(blob) })),
        () => setError('Không đọc được ảnh đã lưu.'),
      )
    }
  }, [data, urls, store, template.presetPhotos])

  const photoUrl = useCallback(
    (id: string) => urls[id] ?? template.presetPhotos?.[id],
    [urls, template.presetPhotos],
  )

  const videoUrl = useCallback(
    (id: string) => (urls[id] ? undefined : template.presetVideos?.[id]),
    [urls, template.presetVideos],
  )

  const reset = useCallback(async () => {
    await store.clear().catch(() => setError(SAVE_ERROR))
    latest.current = initialBook(template)
    setData(latest.current)
    setUrls({})
  }, [template, store])

  return { data, update, photoUrl, videoUrl, error, setError, reset }
}
