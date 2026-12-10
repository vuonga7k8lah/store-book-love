import '@fontsource/dancing-script/500.css'
import '@fontsource/playfair-display/700.css'
import '@fontsource/be-vietnam-pro/400.css'
import './style.css'
import type { Template } from '../types'
import { giftBook } from './giftBook'
import { PRESET_PHOTOS, PRESET_VIDEOS } from './mediaManifest'
import { chapters, pages } from './pages'

export const scrapbook: Template = {
  id: 'scrapbook-do',
  name: 'Ba năm mình bên nhau — Hùng Vương ♥ Phạm Hạnh',
  chapters,
  pages,
  defaultBook: giftBook,
  presetPhotos: PRESET_PHOTOS,
  presetVideos: PRESET_VIDEOS,
}
