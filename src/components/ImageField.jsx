import { useEffect, useRef, useState } from 'react'
import { compressImage } from '../utils.js'

// اختيار صورة واحدة مع معاينة وضغط تلقائي قبل الرفع
export default function ImageField({ file, onChange, onError, label = 'ضيف صورة' }) {
  const input = useRef(null)
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!file) return setPreview(null)
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  async function pick(e) {
    const chosen = e.target.files?.[0]
    e.target.value = ''
    if (!chosen) return
    setBusy(true)
    try {
      onChange(await compressImage(chosen))
    } catch (err) {
      onError?.(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="image-field">
      <input ref={input} type="file" accept="image/*" hidden onChange={pick} />
      {preview ? (
        <div className="image-preview">
          <img src={preview} alt="الصورة اللي اخترتها" />
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(null)}>
            شيل الصورة
          </button>
        </div>
      ) : (
        <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? 'بنجهز الصورة...' : label}
        </button>
      )}
    </div>
  )
}
