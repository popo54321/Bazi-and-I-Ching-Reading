// Saves text as a file through the browser, or in the Android app through Android's share sheet
// (a WebView can't download a file made in the page).
import { isNative, shareTextFile } from '../../install/native.ts'

/** Offers `text` as a download named `filename`, with the given MIME type. */
export function download(filename: string, text: string, mime: string): void {
  if (isNative()) {
    void shareTextFile(filename, text)
    return
  }
  const url = URL.createObjectURL(new Blob([text], { type: mime }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
