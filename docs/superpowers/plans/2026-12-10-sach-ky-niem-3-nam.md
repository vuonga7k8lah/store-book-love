# Sách lật kỷ niệm 3 năm tặng vợ Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Biến dự án `story-book` và kho 105 file ảnh/video trong `assets/images/` thành cuốn sách lật kỷ niệm 3 năm (`17/12/2023 – 17/12/2026`) chồng (Hùng Vương) tặng vợ (Phạm Hạnh) với 30 trang chia 5 chương, có thiệp mở quà, nhạc nền “Một Đời”, mục lục chương và chạm phóng to ảnh/video.

**Architecture:** Một script Python chuẩn hóa trước 97 ảnh tĩnh độc nhất sang `.webp` đúng chiều EXIF (tối đa `1600px`, bỏ GPS) và 4 video/Live Photo sang `.mp4` nhẹ trong `public/media/`, sinh manifest kiểu tĩnh cho TypeScript. SPA React giữ nguyên mô hình `Template` khai báo trang + ô dữ liệu, mở rộng thêm `chapters`, `defaultBook`, `presetPhotos`, `presetVideos` để trang chủ `/` mở thẳng vào sách quà tặng (kèm Lightbox tách cử chỉ chạm/kéo, thanh mục lục chương, trình phát nhạc “Một Đời”) trong khi `#/sua` vẫn sửa chữ/ảnh và lưu nháp IndexedDB.

**Tech Stack:** React 19, Vite 8, TypeScript, `page-flip` (`StPageFlip`), `idb`, Vitest, Testing Library, Python 3 (`sips` + `Pillow` + `ffmpeg`), Cloudflare Workers Static Assets (`wrangler`).

**Spec:** `docs/superpowers/specs/2026-12-10-sach-ky-niem-3-nam-design.md`

## Global Constraints

- Giao diện tiếng Việt, giọng kể của chồng (`chồng`, `ck`) gửi vợ (`vợ`, `vk`, `bé` — Phạm Hạnh); tên hiển thị: `Hùng Vương` & `Phạm Hạnh`.
- 5 cột mốc cố định: `17/12/2023` (Yêu nhau), `03/03/2025` (Lễ dạm ngõ), `15/03/2026` (Lễ ăn hỏi), `28/03/2026` (Lễ thành hôn), `17/12/2026` (Tròn 3 năm).
- Không sửa hoặc xóa file gốc trong `assets/images/`; lọc 4 bản ảnh Zalo bị trùng với ảnh gốc, giữ trọn 97 ảnh độc nhất + 1 clip selfie 6 giây (= 98 media, trong đó 4 media có video/Live Photo).
- Toàn bộ ảnh xuất sang `.webp` cạnh dài tối đa `1600px`, áp dụng chuẩn `EXIF transpose` (không còn ảnh xoay ngang 90°), xóa siêu dữ liệu EXIF/GPS.
- Điện thoại cầm dọc hiện 1 trang, màn hình ngang hiện 2 trang; hai trang bìa (`required: true`) không thể ẩn; chữ dài tối đa không tràn khung.
- File nhạc nền đọc từ `/music/mot-doi.mp3`; khi chưa có file `.mp3` tĩnh, bấm nút nhạc không được văng lỗi vỡ trang mà hiển thị thông báo tiếng Việt thân thiện kèm lựa chọn phát file `.mp3` từ máy.

## Review Focus

- Ảnh `.HEIC` có cờ EXIF Orientation 6 hoặc 8: sau khi chuyển `.webp` phải đứng đúng chiều, `width < height` khớp với ảnh chụp dọc (Task 1).
- Quy tắc `.gitignore` hiện có dòng `*.mp4`: phải mở ngoại lệ `!public/media/videos/*.mp4` để 4 clip Live Photo không bị bỏ sót khi commit/deploy (Task 1).
- Cử chỉ vuốt để lật trang trên `StPageFlip`: kéo/vuốt `>= 8px` không được kích hoạt nhầm Lightbox phóng to ảnh; chỉ cú chạm nhẹ `< 8px` và `< 300ms` vào ô có media mới mở Lightbox (Task 3).
- File `/music/mot-doi.mp3` chưa tồn tại hoặc trình duyệt chặn `audio.play()` (reject Promise): ứng dụng bắt lỗi êm, giữ trạng thái `playing = false` và hiện hướng dẫn chọn file `.mp3`, không có `UnhandledRejection` (Task 3).
- Người dùng mở `#/sua` lần đầu (IndexedDB trống) hoặc bấm “Làm lại từ đầu”: phải nạp sẵn dữ liệu cuốn sách quà tặng 3 năm (`defaultBook` + `presetPhotos`) thay vì biến thành cuốn sách trắng mất hết 98 ảnh của vợ chồng (Task 4).

---

## Cấu trúc file

```
scripts/prepare-media.py                  chuyển 97 ảnh + 4 video sang public/media/ & sinh manifest
public/media/photos/*.webp                98 ảnh tĩnh & poster đã xoay EXIF, nén WebP <= 1600px
public/media/videos/*.mp4                 4 clip H.264 nhẹ (3 Live Photo + 1 clip 6s)
src/template/types.ts                     thêm ChapterDef, chapterId, videoUrl, music, defaultBook
src/template/scrapbook/mediaManifest.ts   danh sách 98 MediaItem sinh tự động từ script
src/template/scrapbook/pages.tsx          30 trang scrapbook chia 5 chương, khớp khung dọc/ngang & LIVE
src/template/scrapbook/giftBook.ts        dữ liệu lời văn 3 năm Hùng Vương ♥ Phạm Hạnh & ánh xạ đủ 98 media
src/template/scrapbook/style.css          bố cục photobooth, cuộn phim, trái tim 12 ô, khung ngang, đĩa xoay
src/template/scrapbook/index.ts           gắn chapters, defaultBook, presetPhotos, presetVideos vào scrapbook
src/book/useMusic.ts                      điều khiển nhạc “Một Đời” + fallback chọn file .mp3 trên máy
src/book/Lightbox.tsx                     lớp xem phóng to ảnh/video toàn màn hình, chuyển ảnh cùng trang
src/book/BookViewer.tsx                   thanh mục lục chương, tách cử chỉ tap/swipe, kết nối Lightbox & nhạc
src/book/viewer.css                       giao diện mục lục chương, nút nhạc, Lightbox trên mobile/desktop
src/store/useBook.ts                      ưu tiên đọc defaultBook + presetPhotos/presetVideos khi chưa có ảnh mới
src/editor/Editor.tsx                     thêm nút xuất JSON dữ liệu sách, giữ nguyên lưu nháp tức thì
src/App.tsx                               trang chủ `/` hiện thiệp mở quà 3 năm → mở sách; `#/xem`; `#/sua`
```

---

### Task 1: Chuẩn hóa 98 Media sang WebP/MP4 và sinh Manifest

**Files:**
- Create: `scripts/prepare-media.py`
- Create: `src/template/scrapbook/mediaManifest.ts`
- Create: `src/template/scrapbook/mediaManifest.test.ts`
- Modify: `.gitignore`

**Interfaces:**
- Consumes: File gốc trong `assets/images/` (chỉ đọc, tuyệt đối không ghi đè/xóa).
- Produces (`src/template/scrapbook/mediaManifest.ts`):
  ```ts
  export type MediaItem = {
    id: string
    sourceFile: string
    src: string
    videoSrc?: string
    width: number
    height: number
    orientation: 'portrait' | 'landscape'
  }
  export const MEDIA_ITEMS: readonly MediaItem[]
  export const MEDIA_BY_ID: Readonly<Record<string, MediaItem>>
  export const PRESET_PHOTOS: Readonly<Record<string, string>>
  export const PRESET_VIDEOS: Readonly<Record<string, string>>
  ```

- [ ] **Step 1: Viết test thất bại `src/template/scrapbook/mediaManifest.test.ts`**

```ts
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
```

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `npx vitest run src/template/scrapbook/mediaManifest.test.ts`
Expected: FAIL với lỗi không tìm thấy module `./mediaManifest`.

- [ ] **Step 3: Viết `scripts/prepare-media.py`, cập nhật `.gitignore` và chạy script sinh media + manifest**

Trong `scripts/prepare-media.py`:
- Bỏ qua 4 file trùng Zalo trong `DUPLICATES`.
- Với 97 ảnh tĩnh: dùng `sips -s format jpeg -Z 1600` ra file tạm rồi mở bằng `PIL.Image` → `ImageOps.exif_transpose` → lưu WebP chất lượng `82` (không gắn `exif`) vào `public/media/photos/<id>.webp` (cạnh dài `<= 1600`).
- Với 3 cặp Live Photo (`FullSizeRender.MP4`, `IMG_0546.MP4`, `IMG_2039.MP4`): nén bằng `ffmpeg -y -i <in> -vf "scale='min(720,iw)':-2" -c:v libx264 -preset fast -crf 26 -pix_fmt yuv420p -an -movflags +faststart` vào `public/media/videos/<id>.mp4` và gán `videoSrc` cho item tương ứng.
- Với clip độc lập `e2b75a5784384f87b5eab4ce46ff9a39.MOV`: trích khung hình poster đầu tiên sang `.webp` và xuất `.mp4` H.264 vào `public/media/videos/`, thêm làm item thứ 98 (`m098`).
- Cập nhật `.gitignore`: thêm `assets/` và `!public/media/videos/*.mp4` để git nhận 4 video tối ưu mà không commit 121 MB file thô.

- [ ] **Step 4: Chạy lại test để xác nhận PASS**

Run: `npx vitest run src/template/scrapbook/mediaManifest.test.ts`
Expected: PASS (2/2 tests), tổng dung lượng `public/media/` khoảng 10–18 MB.

- [ ] **Step 5: Commit**

```bash
git add .gitignore scripts/prepare-media.py public/media src/template/scrapbook/mediaManifest.ts src/template/scrapbook/mediaManifest.test.ts
git commit -m "feat: chuẩn hóa 98 ảnh và Live Photo sang WebP/MP4 kèm manifest"
```

---

### Task 2: Thiết kế 30 trang Scrapbook 5 chương và dữ liệu quà tặng 3 năm

**Files:**
- Modify: `src/template/types.ts`
- Modify: `src/template/scrapbook/pages.tsx`
- Create: `src/template/scrapbook/giftBook.ts`
- Modify: `src/template/scrapbook/style.css`
- Modify: `src/template/scrapbook/index.ts`
- Remove: `src/template/scrapbook/demo.ts` (thay thế bằng `giftBook.ts`)
- Modify: `src/template/scrapbook/scrapbook.test.tsx`

**Interfaces:**
- Consumes: `MEDIA_ITEMS`, `MEDIA_BY_ID`, `PRESET_PHOTOS`, `PRESET_VIDEOS` từ `mediaManifest.ts`.
- Produces (`src/template/types.ts` & `src/template/scrapbook/index.ts`):
  ```ts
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
  export function initialBook(t: Template): BookData // trả bản sao sâu của t.defaultBook nếu có, ngược lại emptyBook(t)
  ```

- [ ] **Step 1: Viết test thất bại trong `src/template/scrapbook/scrapbook.test.tsx`**

Kiểm tra các bất biến của spec:
- `scrapbook.pages` có đúng **30 trang**, trang đầu (`bia`) và trang cuối (`biasau`) có `required: true`.
- `scrapbook.chapters` gồm 6 mục điều hướng (`mo-dau`, `doi-thuong`, `vi-vu`, `marathon`, `ve-mot-nha`, `mot-doi`) và mọi trang đều có `chapterId` hợp lệ.
- Mọi `slot.id` không trùng nhau; tổng số ô `photo` là `102` ô.
- `initialBook(scrapbook)` điền đầy đủ **100% ô ảnh** và sử dụng **đủ cả 98 `id` trong `MEDIA_ITEMS`** (không sót bất kỳ bức ảnh hay clip nào).
- Lời văn chứa đúng tên `Hùng Vương`, `Phạm Hạnh`, các mốc `2023-12-17`, `2025-03-03`, `2026-03-15`, `2026-03-28`, `2026-12-17`, và bài hát `Một Đời`.
- Khung có video (`videoUrl` trả về đường dẫn `.mp4`) render thẻ `<video>` và nhãn `LIVE`; mọi ô `.ph` có ảnh đều gắn `data-photo-id`.
- Mọi trang render không lỗi cả khi trống ảnh lẫn khi chữ dài tối đa không khoảng trắng (`'ễ'.repeat(s.max)`).

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `npx vitest run src/template/scrapbook/scrapbook.test.tsx`
Expected: FAIL (hiện tại mẫu cũ đang là 50 trang, chưa có `chapters`, `initialBook`, `giftBook`).

- [ ] **Step 3: Cài đặt `types.ts`, 30 trang trong `pages.tsx`, `style.css`, `giftBook.ts` và `index.ts`**

- Xây dựng đúng 30 trang theo mục “2. Cấu trúc cuốn sách 30 trang qua 5 chương” của spec:
  - Trang 1: Bìa trước (`mo-dau`).
  - Trang 2–8: Chương I *Đời thường* (`doi-thuong`, 25 ô media: bắt đầu `1712`, photobooth + clip 6s, hoa & tờ giấy viết tay lúc vợ ngủ, quán quen & siêu thị, I Love You, 2 trang cuộn phim phố phường).
  - Trang 9–15: Chương II *Vi vu* (`vi-vu`, 27 ô media: săn mây Tây Bắc, Ninh Bình & Huế, biển & thủy cung, hoàng hôn & pháo hoa ghép tim, 3 trang tem thư & bưu thiếp lễ hội).
  - Trang 16–19: Chương III *Marathon* (`marathon`, 15 ô media: chạy 5h sáng Strava, chạy đêm Hà Nội & Lăng Bác, nắm tay qua vạch Finish, đứng bục huy chương).
  - Trang 20–25: Chương IV *Về một nhà* (`ve-mot-nha`, 17 ô media: con đường 3 năm 5 cột mốc, cầu hôn & giấy Đăng ký kết hôn, 2 trang Dạm ngõ `03/03/2025` & Ăn hỏi `15/03/2026` áo dài đỏ ưu tiên khung ngang, 2 trang Lễ Thành Hôn `28/03/2026`).
  - Trang 26–30: Chương V *Một Đời* (`mot-doi`, 16 ô media + 2 ô bìa đầu = tổng 102 ô: đĩa than xoay *“Một Đời”* có nút phát nhạc đồng bộ `p.music`, trái tim đủ 12 ô `.h1`..`.h12`, 20 điều chồng thương ở vợ, lá thư kỷ niệm 3 năm chồng gửi vợ với dải 3 ảnh `.strip` + 1 ảnh chính, và Bìa sau).
- Khớp chính xác 13 ảnh `landscape` vào các ô khung ngang (`.landscape-slot` / `.span2` / trang lễ ăn hỏi, đám cưới, chạy đêm, bục giải chạy, quán scrapbook, Giáng sinh) và 85 khung `portrait` vào các ô khung dọc, đặt tâm cắt `(x, y)` hợp lý để không cắt mặt.

- [ ] **Step 4: Chạy test để xác nhận PASS**

Run: `npx vitest run src/template/scrapbook/scrapbook.test.tsx`
Expected: PASS toàn bộ các bài kiểm tra cấu trúc, dữ liệu 98 media và render.

- [ ] **Step 5: Commit**

```bash
git rm -f src/template/scrapbook/demo.ts 2>/dev/null || rm -f src/template/scrapbook/demo.ts
git add src/template/types.ts src/template/scrapbook/
git commit -m "feat: mẫu scrapbook 30 trang 5 chương và dữ liệu kỷ niệm 3 năm tặng vợ"
```

---

### Task 3: Mục lục 5 chương, Lightbox chạm phóng to và nhạc nền “Một Đời” trên `BookViewer`

**Files:**
- Create: `src/book/useMusic.ts`
- Create: `src/book/Lightbox.tsx`
- Modify: `src/book/BookViewer.tsx`
- Modify: `src/book/viewer.css`
- Modify: `src/book/BookViewer.test.tsx`

**Interfaces:**
- Consumes: `Template`, `BookData`, `PageProps` từ `src/template/types.ts`.
- Produces:
  ```ts
  export type MusicController = {
    playing: boolean
    notice: string
    play: () => Promise<void>
    pause: () => void
    toggle: () => void
    pickLocalFile: (file: File) => Promise<void>
    clearNotice: () => void
  }
  export function useMusic(src?: string): MusicController // mặc định '/music/mot-doi.mp3'

  export function BookViewer(p: {
    template: Template
    data: BookData
    photoUrl: PageProps['photoUrl']
    videoUrl?: PageProps['videoUrl']
    music?: MusicController
  }): JSX.Element
  ```

- [ ] **Step 1: Viết test thất bại trong `src/book/BookViewer.test.tsx`**

Thêm các test hành vi thực:
- Hiển thị thanh mục lục đủ các chương của `scrapbook`; bấm vào nút chương *“Về một nhà”* chuyển trạng thái chương đang chọn sang *“Về một nhà”*.
- Chạm nhẹ (`pointerDown` tại `(100, 100)` → `pointerUp` tại `(102, 101)`) vào một khung `.ph[data-photo-id]` mở hộp thoại Lightbox (`role="dialog"`) hiển thị đúng ảnh đó, cho phép chuyển sang ảnh kế tiếp trong trang và đóng bằng phím `Escape` hoặc nút đóng.
- Kéo/vuốt để lật trang (`pointerDown` tại `(200, 100)` → `pointerUp` tại `(120, 100)`, độ lệch `80px >= 8px`) **không** mở Lightbox.
- Khi bấm nút nhạc mà `HTMLMediaElement.prototype.play` bị lỗi (ví dụ chưa có file `/music/mot-doi.mp3`), không có lỗi văng ra ngoài, trạng thái `playing` giữ `false` và hiện thông báo tiếng Việt hướng dẫn chọn file `.mp3`.

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `npx vitest run src/book/BookViewer.test.tsx`
Expected: FAIL (chưa có thanh chương, Lightbox, `useMusic`).

- [ ] **Step 3: Cài đặt `useMusic.ts`, `Lightbox.tsx`, `BookViewer.tsx` và `viewer.css`**

- `useMusic.ts`: quản lý `HTMLAudioElement` (`loop = true`), bắt mọi Promise rejection từ `audio.play()` và sự kiện `error` của `<audio>`; nếu lỗi tải nguồn mặc định thì đặt `notice` tiếng Việt gợi ý chọn file nhạc `.mp3` từ máy (hoặc chép vào `public/music/mot-doi.mp3`) kèm `pickLocalFile(file)` tạo `URL.createObjectURL(file)` để phát ngay. Dọn dẹp `pause()` và `revokeObjectURL` khi unmount.
- `Lightbox.tsx`: overlay toàn màn hình (`role="dialog"`, `aria-modal="true"`), lắng nghe `Escape`, hỗ trợ xem ảnh lớn hoặc `<video controls autoPlay loop playsInline>`, nút `‹` / `›` duyệt các media trên trang đang mở, hiển thị tiêu đề trang và vị trí `k / n`.
- `BookViewer.tsx`:
  - Dải nút chương (`role="navigation"`, `aria-label="Mục lục chương"`) đồng bộ với chỉ số trang hiện tại khi lật (`flip` event) và gọi `flip.current?.turnToPage(targetIdx)` khi bấm.
  - Theo dõi `onPointerDownCapture` / `onPointerUpCapture`: nếu khoảng cách Euclid `< 8` và `dt < 300ms` trên phần tử con của `[data-photo-id]`, mở `Lightbox` với danh sách media của trang chứa phần tử đó.
  - Truyền `videoUrl` và `music` vào `<p.Component />` để đĩa than ở Trang 26 xoay đồng bộ khi nhạc đang phát.

- [ ] **Step 4: Chạy toàn bộ test liên quan để xác nhận PASS**

Run: `npx vitest run src/book/BookViewer.test.tsx`
Expected: PASS toàn bộ test trong `BookViewer.test.tsx` (kể cả test dừng vòng `requestAnimationFrame`).

- [ ] **Step 5: Commit**

```bash
git add src/book/
git commit -m "feat: mục lục 5 chương, chạm phóng to ảnh/video và trình phát nhạc Một Đời"
```

---

### Task 4: Thiệp mở quà kỷ niệm 3 năm tại `/`, kết nối `useBook` và `Editor` (`#/sua`)

**Files:**
- Modify: `src/store/useBook.ts`
- Modify: `src/editor/Editor.tsx`
- Modify: `src/App.tsx`
- Modify: `src/app.css`
- Modify: `src/editor/Editor.test.tsx`
- Create: `src/App.test.tsx`

**Interfaces:**
- Consumes: `initialBook(template)`, `template.presetPhotos`, `template.presetVideos` (Task 2); `useMusic`, `BookViewer` (Task 3).
- Produces:
  - `useBook(template, store)` trả thêm `videoUrl: (id: string) => string | undefined`; khởi tạo từ `initialBook(template)` khi `store.load()` trả `undefined`; `photoUrl(id)` trả `urls[id] ?? template.presetPhotos?.[id]`; `reset()` khôi phục về `initialBook(template)`.
  - `App`: `/` hiển thị thiệp mở quà *“Gửi vợ yêu Phạm Hạnh”* với nút *“Mở sách & bật nhạc ♪”* và *“Mở không bật nhạc”* → mở `BookViewer` đọc dữ liệu từ `useBook` (để mọi chỉnh sửa trên máy chồng cũng hiện ngay, và máy vợ mở link mới thấy trọn vẹn bản mặc định `giftBook`); `#/xem` mở thẳng sách không qua thiệp; `#/sua` mở `Editor` có thêm nút *“Xuất file dữ liệu (JSON)”*.

- [ ] **Step 1: Viết test thất bại trong `src/App.test.tsx` và bổ sung test vào `src/editor/Editor.test.tsx`**

Trong `src/App.test.tsx`:
- Vào `#/` hiện tấm thiệp kỷ niệm 3 năm có tên `Phạm Hạnh`, mốc `17.12.2023 – 17.12.2026`, **không** còn dòng chữ công cụ cũ *“Chọn đủ 100 ảnh”*.
- Bấm *“Mở sách & bật nhạc ♪”* sẽ gọi phát nhạc và hiển thị trình xem sách lật cùng mục lục 5 chương.
- Bấm *“Mở không bật nhạc”* sẽ mở sách mà không gọi phát nhạc.

Trong `src/editor/Editor.test.tsx`:
- Khi `store.load()` trả `undefined`, `Editor` nạp sẵn tiêu đề mặc định của sách kỷ niệm 3 năm (*“Ba năm mình bên nhau”*) và hiển thị được ảnh tĩnh có sẵn từ `presetPhotos` mà không bắt người dùng tải lại từ đầu.

- [ ] **Step 2: Chạy test để xác nhận FAIL**

Run: `npx vitest run src/App.test.tsx src/editor/Editor.test.tsx`
Expected: FAIL (`App.tsx` vẫn đang hiện trang công cụ cũ và import `./template/scrapbook/demo` đã xóa).

- [ ] **Step 3: Cập nhật `useBook.ts`, `Editor.tsx`, `App.tsx` và `app.css`**

- `useBook.ts`: thay `emptyBook(template)` bằng `initialBook(template)` khi tạo mới và khi `reset()`; `photoUrl` ưu tiên Blob mới người dùng vừa đổi trong IndexedDB (`urls[id]`), fallback về `template.presetPhotos?.[id]`; thêm `videoUrl` trả `urls[id] ? undefined : template.presetVideos?.[id]`.
- `Editor.tsx`: truyền `videoUrl={videoUrl}` cho bản xem trước trang; thêm nút *“Tải JSON dữ liệu”* tạo file `sach-ky-niem-3-nam.json` chứa `data` hiện tại; đổi nhãn nút reset thành *“Khôi phục bản gốc 3 năm”* (vẫn giữ hộp thoại `window.confirm`).
- `App.tsx` & `app.css`: thiết kế tấm thiệp phong bì đỏ kem trang nhã tại `/` với hiệu ứng mở mượt, tôn trọng `prefers-reduced-motion`, kèm nút nhỏ góc dưới hoặc đường dẫn `#/sua` kín đáo để chồng chỉnh sách.

- [ ] **Step 4: Chạy toàn bộ test suite và kiểm tra build TypeScript + Vite**

Run: `npm test && npm run build`
Expected: PASS toàn bộ test files (0 failures) và `vite build` thành công (exit 0).

- [ ] **Step 5: Commit**

```bash
git add src/store/useBook.ts src/editor/Editor.tsx src/editor/Editor.test.tsx src/App.tsx src/App.test.tsx src/app.css
git commit -m "feat: thiệp mở quà kỷ niệm 3 năm và nạp sẵn dữ liệu sách vào trình sửa"
```

---

### Task 5: Kiểm thử trực quan trên trình duyệt (Mobile & Desktop) và rà soát hoàn thiện

**Files:**
- Modify (nếu phát hiện lệch khung/chữ khi kiểm tra trình duyệt): `src/template/scrapbook/style.css`, `src/book/viewer.css`, `src/app.css`, `src/template/scrapbook/giftBook.ts`

**Interfaces:**
- Consumes: Bản build hoàn chỉnh từ Tasks 1–4.
- Produces: Bản build sạch lỗi console, bố cục chuẩn trên cả màn hình điện thoại `390×844` (1 trang dọc) và máy tính `1440×900` (2 trang mở đôi), sẵn sàng `npx wrangler deploy`.

- [ ] **Step 1: Khởi chạy máy chủ local và kiểm tra bằng trình duyệt thật ở kích thước điện thoại & máy tính**

Run: `npm run dev` (hoặc `npx vite preview --port 4173`) và dùng trình duyệt kiểm tra:
1. Màn hình thiệp mở quà ở `390×844` và `1440×900`.
2. Bấm mở sách → kiểm tra lật trang qua cả 5 chương, kiểm tra các trang đặc biệt (Photobooth + clip 6s, Pháo hoa ghép tim, Marathon Finish, Con đường 3 năm 5 cột mốc, Lễ Ăn Hỏi & Lễ Thành Hôn, Đĩa than “Một Đời”, Trái tim 12 ảnh, 20 điều thương vợ, Lá thư cuối).
3. Kiểm tra không có ảnh nào bị xoay ngang 90° hay vỡ khung, chữ không bị cắt mất ý.
4. Kiểm tra chạm nhẹ vào một tấm ảnh trong trang Trái tim 12 ảnh → mở Lightbox nét toàn màn hình, chuyển ảnh và đóng lại.
5. Kiểm tra màn `#/sua` hiển thị đúng bản xem trước và sửa thử câu chữ.
6. Kiểm tra Console không có lỗi runtime và chạy `npx wrangler deploy --dry-run`.

- [ ] **Step 2: Chạy kiểm tra cuối cùng (`npm test && npm run build`) và commit nếu có tinh chỉnh giao diện**

Run: `npm test && npm run build`
Expected: PASS 100%, exit code 0.
