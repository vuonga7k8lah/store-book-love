import { useState } from 'react'
import type { BookStore } from '../store/bookStore'
import { compressImage } from '../store/image'
import { SAVE_ERROR, useBook } from '../store/useBook'
import type { SlotValue, Template } from '../template/types'
import { Field } from './fields'
import './editor.css'

export function Editor({ template, store }: { template: Template; store: BookStore }) {
  const { data, update, photoUrl, error, setError, reset } = useBook(template, store)
  const [i, setI] = useState(0)
  const [busy, setBusy] = useState(false)
  if (!data) return <p>Đang mở bản nháp…</p>

  const page = template.pages[i]
  const hidden = data.hidden.includes(page.id)
  const go = (n: number) => { setI(n); window.scrollTo?.(0, 0) }

  const setValue = (id: string, v: SlotValue | undefined) => update(d => {
    const values = { ...d.values }
    if (v === undefined) delete values[id]
    else values[id] = v
    return { ...d, values }
  })

  const addPhoto = async (slotId: string, file: File) => {
    setBusy(true)
    setError('')
    try {
      const blob = await compressImage(file)
      const photoId = await store.putPhoto(blob).catch(() => { throw new Error(SAVE_ERROR) })
      setValue(slotId, { photoId, x: 50, y: 50, zoom: 1 })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Không thêm được ảnh.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="editor">
      <div className="bar">
        <a className="btn" href="#/">← Trang chủ</a>
        <a className="btn primary" href="#/xem">Xem sách</a>
      </div>
      <div className="editor-body">
        <div className="preview">
          <div className={`preview-page${hidden ? ' off' : ''}`}>
            <div className="page-box"><page.Component values={data.values} photoUrl={photoUrl} /></div>
          </div>
        </div>
        <div className="form">
          <select aria-label="Chọn trang" value={i} onChange={e => go(Number(e.target.value))}>
            {template.pages.map((p, n) => <option key={p.id} value={n}>{n + 1}. {p.title}{data.hidden.includes(p.id) ? ' (đã bỏ)' : ''}</option>)}
          </select>
          {!page.required && (
            <label className="toggle">
              <input type="checkbox" checked={!hidden}
                onChange={() => update(d => ({ ...d, hidden: hidden ? d.hidden.filter(x => x !== page.id) : [...d.hidden, page.id] }))} />
              Dùng trang này
            </label>
          )}
          {error && <p role="alert" className="error">{error}</p>}
          {busy && <p>Đang xử lý ảnh…</p>}
          {page.slots.map(s => (
            <Field key={s.id} slot={s} value={data.values[s.id]}
              onChange={v => setValue(s.id, v)} onPhoto={f => addPhoto(s.id, f)} />
          ))}
          <div className="bar">
            <button disabled={i === 0} onClick={() => go(i - 1)}>‹ Trước</button>
            <button disabled={i === template.pages.length - 1} onClick={() => go(i + 1)}>Sau ›</button>
          </div>
          <button className="link" onClick={() => {
            if (window.confirm('Xoá hết ảnh và chữ đã điền?')) { reset(); go(0) }
          }}>Làm lại từ đầu</button>
        </div>
      </div>
    </div>
  )
}
