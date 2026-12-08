import { compressImage, fitWithin } from './image'

test('thu ảnh lớn', () => expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 }))
test('ảnh dọc', () => expect(fitWithin(3000, 4000)).toEqual({ width: 1200, height: 1600 }))
test('không phóng ảnh nhỏ', () => expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 }))
test('file hỏng báo lỗi tiếng Việt và giữ hướng EXIF', async () => {
  const decode = vi.fn().mockRejectedValue(new Error('x'))
  vi.stubGlobal('createImageBitmap', decode)
  await expect(compressImage(new Blob(['x']))).rejects.toThrow('Không đọc được ảnh này')
  expect(decode).toHaveBeenCalledWith(expect.anything(), { imageOrientation: 'from-image' })
})
