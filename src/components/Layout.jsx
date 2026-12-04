import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import Avatar from './Avatar.jsx'
import Logo from './Logo.jsx'
import ThemeToggle from './ThemeToggle.jsx'

export default function Layout() {
  const { user } = useAuth()
  return (
    <>
      <a className="skip-link" href="#main">
        تخطي للمحتوى
      </a>
      <header className="site-header">
        <div className="container header-row">
          <Link to="/" className="brand">
            <Logo />
            <span>صراحة</span>
          </Link>
          <nav className="header-nav" aria-label="القائمة الرئيسية">
            <ThemeToggle />
            {user ? (
              <NavLink to="/dashboard" className="nav-user">
                <Avatar user={user} size={32} />
                <span>صندوقي</span>
              </NavLink>
            ) : (
              <>
                <NavLink to="/login" className="nav-link">
                  تسجيل الدخول
                </NavLink>
                <Link to="/signup" className="btn btn-primary btn-sm">
                  حساب جديد
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main id="main" className="container main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container">الرسائل هنا مجهولة، ومش بنحفظ أي بيانات عن اللي بعتها.</div>
      </footer>
    </>
  )
}
