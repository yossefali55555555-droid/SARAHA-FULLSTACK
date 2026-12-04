import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import AuthShell from '../components/AuthShell.jsx'

const USERNAME_RE = /^[a-z0-9_.]{3,20}$/

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullname: '', username: '', email: '', password: '', phone: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  function check() {
    if (form.fullname.trim().length < 2) return 'الاسم لازم حرفين على الأقل'
    if (!USERNAME_RE.test(form.username)) return 'اسم المستخدم من 3 لـ 20 حرف إنجليزي أو أرقام أو _ .'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'الإيميل مش صحيح'
    if (form.password.length < 8) return 'الباسورد لازم 8 حروف على الأقل'
    if (form.phone && !/^\+?[0-9]{10,15}$/.test(form.phone)) return 'رقم الموبايل مش صحيح'
    return ''
  }

  async function submit(e) {
    e.preventDefault()
    const problem = check()
    if (problem) return setError(problem)
    setError('')
    setBusy(true)
    try {
      await signup({
        fullname: form.fullname.trim(),
        username: form.username,
        email: form.email.trim(),
        password: form.password,
        ...(form.phone ? { phone: form.phone } : {})
      })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="حساب جديد"
      subtitle="في دقيقة هيبقى عندك لينك تستقبل بيه رسائل مجهولة."
      footer={
        <p className="alt-link">
          عندك حساب؟ <Link to="/login">سجل دخول</Link>
        </p>
      }
    >
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="fullname">الاسم</label>
          <input id="fullname" value={form.fullname} onChange={set('fullname')} autoComplete="name" required autoFocus />
        </div>
        <div className="field">
          <label htmlFor="username">اسم المستخدم</label>
          <input
            id="username"
            value={form.username}
            onChange={(e) => setForm((f) => ({ ...f, username: e.target.value.toLowerCase().replace(/\s/g, '') }))}
            autoComplete="username"
            dir="ltr"
            required
            aria-describedby="username-hint"
          />
          <small id="username-hint" className="hint" dir="ltr">
            {window.location.host}/u/{form.username || 'username'}
          </small>
        </div>
        <div className="field">
          <label htmlFor="email">الإيميل</label>
          <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" dir="ltr" required />
        </div>
        <div className="field">
          <label htmlFor="password">الباسورد</label>
          <div className="input-row">
            <input
              id="password"
              type={show ? 'text' : 'password'}
              value={form.password}
              onChange={set('password')}
              autoComplete="new-password"
              dir="ltr"
              required
            />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShow((s) => !s)} aria-pressed={show}>
              {show ? 'إخفاء' : 'إظهار'}
            </button>
          </div>
          <small className="hint">8 حروف على الأقل</small>
        </div>
        <div className="field">
          <label htmlFor="phone">
            رقم الموبايل <span className="optional">(اختياري)</span>
          </label>
          <input id="phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" dir="ltr" />
        </div>
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'بنجهز صندوقك...' : 'إنشاء الحساب'}
        </button>
      </form>
    </AuthShell>
  )
}
