import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="panel narrow center-text">
      <h1>الصفحة مش موجودة</h1>
      <p className="muted">اللينك ده غلط أو الصفحة اتنقلت.</p>
      <Link className="btn btn-primary" to="/">
        ارجع للرئيسية
      </Link>
    </section>
  )
}
