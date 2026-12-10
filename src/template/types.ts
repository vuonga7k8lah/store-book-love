import type { FC } from 'react'

export type SlotDef =
  | { id: string; kind: 'photo'; label: string }
  | { id: string; kind: 'text'; label: string; max: number; default: string; multiline?: boolean }
  | { id: string; kind: 'date'; label: string; default: string }
  | { id: string; kind: 'list'; label: string; maxItems: number; maxLength: number; default: string[] }

export type PhotoValue = { photoId: string; x: number; y: number; zoom: number }
export type SlotValue = string | string[] | PhotoValue
export type BookData = { templateId: string; values: Record<string, SlotValue>; hidden: string[] }
export type ChapterDef = { id: string; label: string }

export type PageProps = {
  values: Record<string, SlotValue>
  photoUrl: (photoId: string) => string | undefined
  videoUrl?: (photoId: string) => string | undefined
  music?: { playing: boolean; toggle: () => void }
}

export type PageDef = {
  id: string
  title: string
  chapterId?: string
  required?: boolean
  slots: SlotDef[]
  Component: FC<PageProps>
}

export type Template = {
  id: string
  name: string
  chapters?: ChapterDef[]
  pages: PageDef[]
  defaultBook?: BookData
  presetPhotos?: Readonly<Record<string, string>>
  presetVideos?: Readonly<Record<string, string>>
}

export function emptyBook(t: Template): BookData {
  const values: BookData['values'] = {}
  for (const s of t.pages.flatMap(p => p.slots)) if (s.kind !== 'photo') values[s.id] = s.default
  return { templateId: t.id, values, hidden: [] }
}

export function initialBook(t: Template): BookData {
  if (!t.defaultBook) return emptyBook(t)
  const values: BookData['values'] = {}
  for (const [k, v] of Object.entries(t.defaultBook.values)) {
    values[k] = Array.isArray(v) ? [...v] : typeof v === 'object' ? { ...v } : v
  }
  return { templateId: t.id, values, hidden: [...t.defaultBook.hidden] }
}

export function visiblePages(t: Template, d: BookData): PageDef[] {
  return t.pages.filter(p => p.required || !d.hidden.includes(p.id))
}
