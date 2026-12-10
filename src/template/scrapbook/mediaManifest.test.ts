import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { MEDIA_BY_ID, MEDIA_ITEMS, PRESET_PHOTOS, PRESET_VIDEOS } from './mediaManifest'

const DUPLICATES = [
  'z6301445253154_36a1f6e89e1312bfe19e9281aa2c8c66.jpg',
  'z6301445251850_328733c687ec91eec7d0bbf49402eaeb.jpg',
  'z6301445253352_722fd5d67f76be56a31370ed6e46f090.jpg',
  'z6301445255915_7782f09b2bdb390e2b8eabcbaccf2b27.jpg',
]

test('có đúng 98 media độc nhất, bỏ 4 bản trùng Zalo, gồm 13 ảnh ngang và 85 khung dọc', () => {
  expect(MEDIA_ITEMS).toHaveLength(98)
  expect(new Set(MEDIA_ITEMS.map(m => m.id)).size).toBe(98)
  for (const dup of DUPLICATES) {
    expect(MEDIA_ITEMS.some(m => m.sourceFile === dup)).toBe(false)
  }
  expect(MEDIA_ITEMS.filter(m => m.orientation === 'landscape')).toHaveLength(13)
  expect(MEDIA_ITEMS.filter(m => m.orientation === 'portrait')).toHaveLength(85)
  expect(Object.keys(PRESET_VIDEOS)).toHaveLength(4)
  expect(Object.keys(PRESET_PHOTOS)).toHaveLength(98)
})

test('ảnh HEIC có cờ xoay EXIF (vd IMG_0909.HEIC) được xoay đứng đúng chiều và mọi file xuất tồn tại thật trên đĩa', () => {
  const regDoc = MEDIA_ITEMS.find(m => m.sourceFile === 'IMG_0909.HEIC')
  expect(regDoc).toBeDefined()
  expect(regDoc!.orientation).toBe('portrait')
  expect(regDoc!.height).toBeGreaterThan(regDoc!.width)

  for (const item of MEDIA_ITEMS) {
    expect(MEDIA_BY_ID[item.id]).toEqual(item)
    const imgPath = resolve(process.cwd(), 'public', item.src.replace(/^\//, ''))
    expect(existsSync(imgPath)).toBe(true)
    expect(statSync(imgPath).size).toBeGreaterThan(1000)
    if (item.videoSrc) {
      const vidPath = resolve(process.cwd(), 'public', item.videoSrc.replace(/^\//, ''))
      expect(existsSync(vidPath)).toBe(true)
      expect(statSync(vidPath).size).toBeGreaterThan(1000)
    }
  }
})
