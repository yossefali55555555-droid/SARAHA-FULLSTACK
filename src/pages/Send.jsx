import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { request } from '../api.js'
import { useAuth } from '../auth.jsx'
import Avatar from '../components/Avatar.jsx'
import ImageField from '../components/ImageField.jsx'

const MAX = 1000

export default function Send() {
  const { username } = useParams()
  const { user } = useAuth()
  const [status, setStatus] = useState('loading')
  const [profile, setProfile] = useState(null)
  const [content, setContent] = useState('')
  const [image, setImage] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let alive = true
    setStatus('loading')
    request(`/user/profile/${encodeURIComponent(username)}`, { auth: false })
      .then((r) => {
        if (!alive) return
        setProfile(r.data)
        setStatus('ready')
        document.title = `ابعت رسالة مجهولة لـ ${r.data.fullname}`
      })
      .catch((e) => alive && setStatus(e.status === 404 ? 'missing' : 'error'))
    return () => {
      alive = false
      document.title = 'صراحة — رسائل مجهولة'
    }
  }, [username, attempt])

  async function submit(e) {
    e.preventDefault()
    if (!content.trim() && !image) return setError('اكتب رسالة أو ضيف صورة')
    setError('')
    setBusy(true)
    try {
      const form = new FormData()
      form.append('to', profile.username)
      if (content.trim()) form.append('content', content.trim())
      if (image) form.append('images', image)
      await request('/message/send', { method: 'POST', form, auth: false })
      setSent(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function again() {
    setContent('')
    setImage(null)
    setSent(false)
  }

  if (status === 'loading') {
    return (
      <div className="center-note" role="status">
        <span className="spinner" aria-hidden="true" />
        <span>بنفتح الصفحة...</span>
      </div>
    )
  }

  if (status === 'missing') {
    return (
      <section className="panel narrow center-text">
        <h1>الصفحة دي مش موجودة</h1>
        <p className="muted">اتأكد من اللينك، أو اعمل صندوقك الخاص.</p>
        <Link className="btn btn-primary" to="/signup">
          اعمل صندوقك
        </Link>
      </section>
    )
  }

  if (status === 'error') {
    return (
      <section className="panel narrow center-text">
        <h1>مقدرناش نفتح الصفحة</h1>
        <p className="muted">تأكد من النت وجرب تاني.</p>
        <button className="btn btn-primary" onClick={() => setAttempt((n) => n + 1)}>
          حاول تاني
        </button>
      </section>
    )
  }

  return (
    <section className="send-wrap">
      <div className="airmail send-card">
        <div className="send-inner">
          <header className="send-head">
            <Avatar user={profile} size={56} />
            <div>
              <h1>ابعت رسالة لـ {profile.fullname}</h1>
              <p className="muted">
                <bdi>@{profile.username}</bdi>
              </p>
            </div>
          </header>

          {sent ? (
            <div className="sent" role="status">
              <h2>الرسالة اتبعتت</h2>
              <p className="muted">{profile.fullname} هتوصله رسالتك من غير اسمك.</p>
              <div className="actions">
                <button className="btn btn-outline" onClick={again}>
                  ابعت رسالة تانية
                </button>
                {!user && (
                  <Link className="btn btn-primary" to="/signup">
                    اعمل صندوقك الخاص
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              {user?.username === profile.username && (
                <p className="note">دي صفحتك. شارك اللينك مع غيرك عشان يبعتولك.</p>
              )}
              <div className="field">
                <label htmlFor="content">رسالتك</label>
                <textarea
                  id="content"
                  rows={6}
                  maxLength={MAX}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="اكتب اللي عايز تقوله..."
                />
                <small className="hint counter">
                  {content.length} / {MAX}
                </small>
              </div>
              <ImageField file={image} onChange={setImage} onError={setError} />
              <p className="privacy">اسمك مش هيظهر، ومش بنحفظ أي بيانات عنك.</p>
              {error && (
                <p className="alert" role="alert">
                  {error}
                </p>
              )}
              <button className="btn btn-primary btn-block" disabled={busy || (!content.trim() && !image)}>
                {busy ? 'بنبعت...' : 'ابعت الرسالة'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
