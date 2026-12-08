const ERROR = 'Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG.'

export function fitWithin(w: number, h: number, max = 1600) {
  const k = Math.min(1, max / Math.max(w, h))
  return { width: Math.round(w * k), height: Math.round(h * k) }
}

// Vẽ lại qua canvas nên EXIF (kể cả GPS) bị bỏ.
export async function compressImage(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error(ERROR)
  })
  const canvas = document.createElement('canvas')
  Object.assign(canvas, fitWithin(bitmap.width, bitmap.height))
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error(ERROR))), 'image/jpeg', 0.85))
}
