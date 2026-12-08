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

test('trình duyệt cũ không hiểu from-image thì giải mã bằng <img>', async () => {
  vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new TypeError('bad enum')))
  vi.stubGlobal('Image', class { src = ''; naturalWidth = 3000; naturalHeight = 4000; decode = async () => {} })
  URL.createObjectURL = () => 'blob:x'
  URL.revokeObjectURL = () => {}
  const draw = vi.fn()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: draw } as never)
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(cb => cb(new Blob(['ok'])))
  await expect(compressImage(new Blob(['x']))).resolves.toBeInstanceOf(Blob)
  expect(draw).toHaveBeenCalledWith(expect.anything(), 0, 0, 1200, 1600)
})
