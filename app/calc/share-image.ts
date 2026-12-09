export type ShareImageOutcome = 'shared' | 'copied' | 'downloaded' | 'cancelled'

// Hands a PNG to the best target the device has:
//   - Touch devices with file sharing: the native share sheet.
//   - Everywhere else: the clipboard as an image, ready to paste into Discord
//     or a chat.
//   - If neither works: a file download.
//
// `image` is a promise on purpose. Safari only lets a page write to the
// clipboard inside the click handler, so the ClipboardItem must be built
// before the PNG is ready and given the pending blob.
export const shareImage = async (
  image: Promise<Blob>,
  fileName: string,
): Promise<ShareImageOutcome> => {
  const isTouch = window.matchMedia('(pointer: coarse)').matches

  if (isTouch && typeof navigator.canShare === 'function') {
    const file = new File([await image], fileName, { type: 'image/png' })
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] })
        return 'shared'
      } catch (error) {
        // The user closed the share sheet. That is not an error.
        if (error instanceof DOMException && error.name === 'AbortError') {
          return 'cancelled'
        }
        // NotAllowedError (the click permission expired) and other errors
        // fall through to the download.
      }
    }
  } else if (typeof ClipboardItem !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': image }),
      ])
      return 'copied'
    } catch {
      // Firefox without image clipboard support, or permission denied:
      // fall through to the download.
    }
  }

  const url = URL.createObjectURL(await image)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
  return 'downloaded'
}
