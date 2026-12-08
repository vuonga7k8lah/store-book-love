const ERROR = 'Không đọc được ảnh này. Hãy chọn ảnh JPG hoặc PNG.'

export function fitWithin(w: number, h: number, max = 1600) {
  const k = Math.min(1, max / Math.max(w, h))
  return { width: Math.round(w * k), height: Math.round(h * k) }
}

async function decode(file: Blob) {
  try {
    const b = await createImageBitmap(file, { imageOrientation: 'from-image' })
    return { source: b as CanvasImageSource, width: b.width, height: b.height, close: () => b.close() }
  } catch (e) {
    if (!(e instanceof TypeError)) throw e
    // Safari cũ không nhận 'from-image'; thẻ <img> tự xoay theo EXIF.
    const img = new Image()
    const url = (img.src = URL.createObjectURL(file))
    await img.decode()
    return { source: img as CanvasImageSource, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) }
  }
}

// Vẽ lại qua canvas nên EXIF (kể cả GPS) bị bỏ.
export async function compressImage(file: Blob): Promise<Blob> {
  const bitmap = await decode(file).catch(() => {
    throw new Error(ERROR)
  })
  const canvas = document.createElement('canvas')
  Object.assign(canvas, fitWithin(bitmap.width, bitmap.height))
  canvas.getContext('2d')!.drawImage(bitmap.source, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error(ERROR))), 'image/jpeg', 0.85))
}
