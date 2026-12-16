import { useEffect, useState } from 'react'

const formats = { 'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'webp': 'image/webp', 'gif': 'image/gif', 'avif': 'image/avif', 'woff2': 'font/woff2' }

export function uploadMime(file) {
  return formats[file.name.split('.').at(-1).toLowerCase()] || file.type
}

export function isSupportedImage(mime) {
  return mime.startsWith('image/') && Object.values(formats).includes(mime)
}

export async function validateProjectImage(file) {
  const mime = uploadMime(file)
  if (!isSupportedImage(mime)) throw new Error('Choose a PNG, JPEG, WebP, GIF or AVIF image.')
  if (file.size > 8 * 1024 * 1024) throw new Error('Choose an image 8 MB or smaller.')
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
  } catch {
    throw new Error('This image could not be previewed. Choose another file.')
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function usePreview(file) {
  const [preview, setPreview] = useState('')
  useEffect(() => {
    if (!file) {
      setPreview('')
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  return preview
}

