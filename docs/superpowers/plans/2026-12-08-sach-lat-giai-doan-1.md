# Sách lật tình yêu, giai đoạn 1: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web để người dùng chọn ảnh từ máy, điền vào mẫu đỏ scrapbook và lật xem cuốn sách, chạy trên Cloudflare.

**Architecture:** SPA React tĩnh. Một mẫu là danh sách trang khai báo ô + component hiển thị; trình điền và trình xem chỉ đọc khai báo đó. Ảnh và chữ lưu trong IndexedDB sau interface `BookStore` để giai đoạn 2 thay bằng R2.

**Tech Stack:** React, Vite, TypeScript, `page-flip`, `idb`, Vitest, Testing Library, `fake-indexeddb`, Wrangler.

**Spec:** `docs/superpowers/specs/2026-12-08-sach-lat-tinh-yeu-design.md`

## Global Constraints

- Giao diện tiếng Việt, ưu tiên điện thoại (rộng 360 px).
- Giai đoạn này không có máy chủ, không tải ảnh đi đâu.
- Ảnh nén còn cạnh dài tối đa 1600 px, JPEG, không giữ EXIF/GPS.
- Điện thoại dọc hiện một trang, màn hình ngang hiện hai trang.
- Trang nào cũng bỏ được, trừ hai bìa.
- Font phải hiển thị đúng tiếng Việt. Không cắt hình từ video.

## Review Focus

- Ảnh HEIC hoặc file hỏng: báo lỗi tiếng Việt, giữ nguyên ảnh cũ (Task 2).
- Ảnh chụp dọc có EXIF xoay: hiển thị đúng chiều (Task 2).
- Đóng tab ngay sau khi gõ: chữ không mất (Task 3).
- IndexedDB đầy hoặc bị chặn (duyệt riêng tư): báo người dùng, không im lặng (Task 3).
- Chữ tiếng Việt dài không khoảng trắng hoặc nhiều dòng: không tràn trang (Task 1).

---

## Cấu trúc file

```
src/template/types.ts          kiểu của mẫu và dữ liệu sách
src/template/scrapbook/        index.ts (khai báo), pages.tsx, style.css
src/book/BookViewer.tsx        sách lật
src/store/bookStore.ts         IndexedDB
src/store/image.ts             nén ảnh
src/editor/Editor.tsx          trình điền
src/editor/fields.tsx          ô ảnh, chữ, ngày, danh sách
src/App.tsx                    điều hướng bằng hash: #/, #/sua, #/xem
```

### Task 1: Mẫu và trình xem sách lật

**Files:** Create `package.json`, cấu hình Vite/TS/Vitest, `.gitignore`, `src/template/**`, `src/book/BookViewer.tsx`, `src/App.tsx`; Test `src/template/scrapbook/scrapbook.test.tsx`

**Interfaces — Produces:**

```ts
type SlotDef =
  | { id: string; kind: 'photo'; label: string }
  | { id: string; kind: 'text'; label: string; max: number; default: string; multiline?: boolean }
  | { id: string; kind: 'date'; label: string; default: string }
  | { id: string; kind: 'list'; label: string; maxItems: number; maxLength: number; default: string[] }
type PhotoValue = { photoId: string; x: number; y: number; zoom: number } // x,y: 0..100; zoom: 1..3
type SlotValue = string | string[] | PhotoValue
type BookData = { templateId: string; values: Record<string, SlotValue>; hidden: string[] }
type PageProps = { values: Record<string, SlotValue>; photoUrl: (photoId: string) => string | undefined }
type PageDef = { id: string; title: string; required?: boolean; slots: SlotDef[]; Component: React.FC<PageProps> }
type Template = { id: string; name: string; pages: PageDef[] }

const scrapbook: Template                    // id 'scrapbook-do'
function emptyBook(t: Template): BookData    // điền sẵn mọi default
function visiblePages(t: Template, d: BookData): PageDef[]
function BookViewer(p: { template: Template; data: BookData; photoUrl: PageProps['photoUrl'] }): JSX.Element
```

14 trang theo thứ tự trong spec, mục "Mẫu đầu tiên". `slot.id` duy nhất trong cả mẫu. Ô ảnh trống hiện khung giữ chỗ. Trang tỉ lệ 3:4, cỡ chữ theo đơn vị container (`cqw`), ô chữ có `overflow-wrap: anywhere` và `overflow: hidden`.

- [ ] **Step 1: Dựng dự án** (`git init`, Vite react-ts, cài các gói ở Tech Stack)
- [ ] **Step 2: Viết test**

```tsx
const slots = scrapbook.pages.flatMap(p => p.slots)
test('14 trang, hai bìa bắt buộc', () => {
  expect(scrapbook.pages).toHaveLength(14)
  expect(scrapbook.pages[0].required && scrapbook.pages.at(-1)!.required).toBe(true)
})
test('slot id không trùng', () => expect(new Set(slots.map(s => s.id)).size).toBe(slots.length))
test('trang ẩn bị loại, bìa thì không', () => {
  const d = { ...emptyBook(scrapbook), hidden: scrapbook.pages.map(p => p.id) }
  expect(visiblePages(scrapbook, d)).toHaveLength(2)
})
test('mọi trang render được khi chưa có ảnh và với chữ dài tối đa không khoảng trắng', () => {
  const d = emptyBook(scrapbook)
  for (const s of slots) if (s.kind === 'text') d.values[s.id] = 'ễ'.repeat(s.max)
  for (const p of scrapbook.pages) render(<p.Component values={d.values} photoUrl={() => undefined} />)
})
```

- [ ] **Step 3: Chạy** `npm test` — Expected: FAIL (chưa có `scrapbook`)
- [ ] **Step 4: Cài đặt** theo Interfaces
- [ ] **Step 5: Chạy** `npm test && npm run build` — Expected: PASS
- [ ] **Step 6: Xem bằng trình duyệt** ở 360×800 và 1440×900, chụp màn hình so với video: lật được, chữ không tràn
- [ ] **Step 7: Commit** `feat: mẫu scrapbook và trình xem sách lật`

### Task 2: Nén ảnh

**Files:** Create `src/store/image.ts`; Test `src/store/image.test.ts`

**Interfaces — Produces:**

```ts
function fitWithin(w: number, h: number, max?: number): { width: number; height: number } // max = 1600
function compressImage(file: Blob): Promise<Blob> // JPEG 0.85; ném Error('Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG.')
```

Dùng `createImageBitmap(file, { imageOrientation: 'from-image' })` rồi vẽ lên canvas (vẽ lại là mất EXIF).

- [ ] **Step 1: Viết test**

```ts
test('thu ảnh lớn', () => expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 }))
test('ảnh dọc', () => expect(fitWithin(3000, 4000)).toEqual({ width: 1200, height: 1600 }))
test('không phóng ảnh nhỏ', () => expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 }))
test('file hỏng báo lỗi tiếng Việt và giữ hướng EXIF', async () => {
  const decode = vi.fn().mockRejectedValue(new Error('x'))
  vi.stubGlobal('createImageBitmap', decode)
  await expect(compressImage(new Blob(['x']))).rejects.toThrow('Không đọc được ảnh này')
  expect(decode).toHaveBeenCalledWith(expect.anything(), { imageOrientation: 'from-image' })
})
```

- [ ] **Step 2: Chạy** `npm test` — Expected: FAIL
- [ ] **Step 3: Cài đặt**
- [ ] **Step 4: Chạy** `npm test` — Expected: PASS
- [ ] **Step 5: Commit** `feat: nén ảnh trên máy`

### Task 3: Lưu bản nháp và trình điền

**Files:** Create `src/store/bookStore.ts`, `src/editor/Editor.tsx`, `src/editor/fields.tsx`; Modify `src/App.tsx`; Test `src/store/bookStore.test.ts`, `src/editor/Editor.test.tsx`

**Interfaces — Consumes:** Task 1, `compressImage`. **Produces:**

```ts
interface BookStore {
  load(): Promise<BookData | undefined>
  save(d: BookData): Promise<void>
  putPhoto(b: Blob): Promise<string>
  getPhoto(id: string): Promise<Blob | undefined>
  clear(): Promise<void>
}
const bookStore: BookStore
function Editor(p: { template: Template; store: BookStore }): JSX.Element
```

Editor: từng trang một, nút Trước/Sau, xem trước trang đang sửa, công tắc bỏ trang, thanh kéo x/y/zoom cho ảnh, nút Xem sách, nút Làm lại (có hỏi xác nhận). Lưu **ngay mỗi lần đổi**, không debounce. Lỗi lưu hiện: "Không lưu được bản nháp. Máy có thể hết chỗ hoặc đang duyệt riêng tư."

- [ ] **Step 1: Viết test**

```ts
test('lưu rồi đọc lại', async () => {
  const d = emptyBook(scrapbook); await bookStore.save(d)
  expect(await bookStore.load()).toEqual(d)
})
test('clear xoá cả ảnh', async () => {
  const id = await bookStore.putPhoto(new Blob(['a'])); await bookStore.clear()
  expect(await bookStore.getPhoto(id)).toBeUndefined()
})
test('gõ chữ là lưu ngay', async () => { /* render Editor với store giả; gõ 'Yêu' vào ô text đầu; expect(save).toHaveBeenLastCalledWith(chứa 'Yêu') */ })
test('lưu lỗi thì báo', async () => { /* save reject; gõ; findByRole('alert') chứa 'Không lưu được bản nháp' */ })
```

- [ ] **Step 2: Chạy** `npm test` — Expected: FAIL
- [ ] **Step 3: Cài đặt**
- [ ] **Step 4: Chạy** `npm test && npm run build` — Expected: PASS
- [ ] **Step 5: Thử bằng trình duyệt** 360×800: chọn ảnh, gõ chữ, tải lại trang (còn nguyên), lật xem
- [ ] **Step 6: Commit** `feat: trình điền sách lưu trên máy`

### Task 4: Đưa lên Cloudflare

**Files:** Create `wrangler.jsonc` (static assets `./dist`, `name: "story-book"`), `README.md`

- [ ] **Step 1: Chạy** `npm run build && npx wrangler deploy --dry-run` — Expected: không lỗi
- [ ] **Step 2: Hỏi người dùng** trước khi đăng công khai; họ tự chạy `npx wrangler login`
- [ ] **Step 3: Chạy** `npx wrangler deploy` — Expected: in ra URL `*.workers.dev`; mở thử URL
- [ ] **Step 4: Commit** `chore: cấu hình Cloudflare`
