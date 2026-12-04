import { useCallback, useEffect, useRef, useState } from 'react'
import { request } from '../api.js'
import { useAuth } from '../auth.jsx'
import { useToast } from '../toast.jsx'
import Avatar from '../components/Avatar.jsx'
import Lightbox from '../components/Lightbox.jsx'
import { compressImage, copyText, fileUrl, profileLink, timeAgo } from '../utils.js'

export default function Dashboard() {
  const { user, logout, refreshUser } = useAuth()
  const toast = useToast()
  const photoInput = useRef(null)
  const [messages, setMessages] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [viewer, setViewer] = useState(null)

  const link = profileLink(user.username)
  const shareText = 'ابعتلي رسالة مجهولة'
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`${shareText}: ${link}`)}`
  const telegram = `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(shareText)}`

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setMessages((await request('/message/getmessages')).data)
      setError('')
    } catch (e) {
      if (e.status !== 401) setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const onVisible = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [load])

  async function copy() {
    toast((await copyText(link)) ? 'اللينك اتنسخ' : 'مقدرتش أنسخ اللينك، انسخه يدوي', 'ok')
  }

  async function share() {
    try {
      await navigator.share({ title: 'ابعتلي رسالة مجهولة', url: link })
    } catch {
      /* المستخدم قفل نافذة المشاركة */
    }
  }

  async function remove(id) {
    try {
      await request(`/message/${id}`, { method: 'DELETE' })
      setMessages((list) => list.filter((m) => m._id !== id))
      setConfirmId(null)
      toast('الرسالة اتحذفت')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  async function changePhoto(e) {
    const chosen = e.target.files?.[0]
    e.target.value = ''
    if (!chosen) return
    setUploading(true)
    try {
      const image = await compressImage(chosen, { maxSide: 512 })
      const form = new FormData()
      form.append('image', image)
      await request('/user/upload', { method: 'POST', form })
      await refreshUser()
      toast('الصورة اتغيرت')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="dash">
      <aside className="dash-side">
        <section className="profile-head">
          <Avatar user={user} size={72} />
          <div className="profile-id">
            <h1>أهلاً يا {user.fullname.split(' ')[0]}</h1>
            <p className="username">
              <bdi>@{user.username}</bdi>
            </p>
          </div>
          <input ref={photoInput} type="file" accept="image/*" hidden onChange={changePhoto} />
          <button className="btn btn-outline btn-sm" disabled={uploading} onClick={() => photoInput.current?.click()}>
            {uploading ? 'بنرفع...' : 'غيّر صورتك'}
          </button>
        </section>

        <section className="panel link-card" aria-labelledby="link-title">
          <h2 id="link-title">لينك صندوقك</h2>
          <p className="muted">أي حد يفتح اللينك ده يقدر يبعتلك رسالة من غير ما يظهر اسمه.</p>
          <div className="link-row">
            <input readOnly value={link} dir="ltr" aria-label="لينك صندوقك" onFocus={(e) => e.target.select()} />
            <button className="btn btn-primary btn-sm" onClick={copy}>
              نسخ
            </button>
          </div>
          <div className="share-row">
            <a className="btn btn-outline btn-sm" href={whatsapp} target="_blank" rel="noopener noreferrer">
              واتساب
            </a>
            <a className="btn btn-outline btn-sm" href={telegram} target="_blank" rel="noopener noreferrer">
              تليجرام
            </a>
            {typeof navigator !== 'undefined' && navigator.share && (
              <button className="btn btn-outline btn-sm" onClick={share}>
                مشاركة
              </button>
            )}
          </div>
        </section>

        <section className="account-actions">
          <button className="btn btn-outline btn-sm" onClick={() => logout(false)}>
            تسجيل الخروج
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => logout(true)}>
            خروج من كل الأجهزة
          </button>
        </section>
      </aside>

      <section className="dash-main" aria-labelledby="inbox-title">
        <div className="inbox-head">
          <h2 id="inbox-title">
            الرسائل{messages ? <span className="count">{messages.length}</span> : null}
          </h2>
          <button className="btn btn-ghost btn-sm" onClick={load} disabled={loading}>
            {loading ? 'بنحدّث...' : 'تحديث'}
          </button>
        </div>

        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}

        {messages === null && !error && (
          <ul className="slips" aria-busy="true" aria-label="بنجيب رسايلك">
            {[0, 1, 2].map((i) => (
              <li key={i} className="slip skeleton" aria-hidden="true" />
            ))}
          </ul>
        )}

        {messages?.length === 0 && (
          <div className="empty">
            <p>لسه مفيش رسائل.</p>
            <p className="muted">انسخ اللينك وابعته لحد، وأول رسالة هتظهر هنا.</p>
          </div>
        )}

        <ul className="slips">
          {messages?.map((m) => (
            <li key={m._id} className="slip">
              {m.content && <p className="slip-text">{m.content}</p>}
              {m.images?.length > 0 && (
                <div className="slip-images">
                  {m.images.map((id) => (
                    <button key={id} type="button" className="thumb" onClick={() => setViewer(id)} aria-label="كبّر الصورة">
                      <img src={fileUrl(id)} alt="صورة مرفقة بالرسالة" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
              <div className="slip-foot">
                <time dateTime={m.createdAt}>{timeAgo(m.createdAt)}</time>
                {confirmId === m._id ? (
                  <span className="confirm">
                    <button className="btn btn-danger btn-sm" onClick={() => remove(m._id)}>
                      تأكيد الحذف
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setConfirmId(null)}>
                      إلغاء
                    </button>
                  </span>
                ) : (
                  <button className="btn btn-ghost btn-sm" onClick={() => setConfirmId(m._id)}>
                    حذف
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <Lightbox id={viewer} onClose={() => setViewer(null)} />
    </div>
  )
}
