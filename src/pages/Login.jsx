import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import AuthShell from '../components/AuthShell.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [iden, setIden] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(iden.trim(), password)
      navigate(location.state?.from || '/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="تسجيل الدخول"
      subtitle="ادخل على صندوقك واقرا رسايلك."
      footer={
        <p className="alt-link">
          معندكش حساب؟ <Link to="/signup">اعمل حساب جديد</Link>
        </p>
      }
    >
      <form onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="iden">الإيميل أو اسم المستخدم</label>
          <input
            id="iden"
            value={iden}
            onChange={(e) => setIden(e.target.value)}
            autoComplete="username"
            dir="ltr"
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="password">الباسورد</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            dir="ltr"
            required
          />
        </div>
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary btn-block" disabled={busy || !iden || !password}>
          {busy ? 'بندخّلك...' : 'دخول'}
        </button>
      </form>
    </AuthShell>
  )
}
