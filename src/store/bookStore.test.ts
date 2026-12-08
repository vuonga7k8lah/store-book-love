import { bookStore } from './bookStore'
import { scrapbook } from '../template/scrapbook'
import { emptyBook } from '../template/types'

test('lưu rồi đọc lại', async () => {
  const d = emptyBook(scrapbook)
  await bookStore.save(d)
  expect(await bookStore.load()).toEqual(d)
})

test('clear xoá cả ảnh và bản nháp', async () => {
  const id = await bookStore.putPhoto(new Blob(['a']))
  await bookStore.clear()
  expect(await bookStore.getPhoto(id)).toBeUndefined()
  expect(await bookStore.load()).toBeUndefined()
})
