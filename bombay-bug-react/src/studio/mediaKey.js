const cdn = '/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/'

export function mediaKey(src = '') {
  return encodeURI(decodeURI(src)
    .replace(/^https:\/\/(cdn\.prod\.website-files\.com\/)/, '/$1')
    .replace(cdn + 'contact-image-1080.webp', cdn + 'contact-image.webp'))
}
