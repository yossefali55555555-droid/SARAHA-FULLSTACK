import { useEffect, useRef } from 'react'
import { fileUrl } from '../utils.js'

export default function Lightbox({ id, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (id && !dialog.open) dialog.showModal()
    if (!id && dialog.open) dialog.close()
  }, [id])

  return (
    <dialog ref={ref} className="lightbox" onClose={onClose} aria-label="عرض الصورة">
      {id && (
        <div className="lb-wrap" onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
          <img src={fileUrl(id)} alt="الصورة المرفقة بالرسالة" />
          <div className="lb-actions">
            <a className="btn btn-outline btn-sm" href={fileUrl(id)} target="_blank" rel="noopener noreferrer">
              فتح في تبويب
            </a>
            <button className="btn btn-primary btn-sm" onClick={() => ref.current?.close()} autoFocus>
              إغلاق
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
