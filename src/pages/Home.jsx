import { Link } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

export default function Home() {
  const { user } = useAuth()
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>خلّي الناس تقولك رأيهم بصراحة</h1>
          <p className="lead">
            اعمل لينك خاص بيك وابعته لأصحابك وزمايلك. أي حد يفتحه يقدر يكتبلك رسالة من غير ما اسمه يظهر.
          </p>
          <div className="actions">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary">
                افتح صندوقي
              </Link>
            ) : (
              <>
                <Link to="/signup" className="btn btn-primary">
                  اعمل صندوقك
                </Link>
                <Link to="/login" className="btn btn-outline">
                  عندي حساب
                </Link>
              </>
            )}
          </div>
        </div>

        <figure className="envelope-stack" aria-label="مثال على رسالة مجهولة">
          <div className="envelope airmail">
          <div className="envelope-inner">
            <dl className="envelope-meta">
              <div>
                <dt>إلى</dt>
                <dd>@youssef</dd>
              </div>
              <div>
                <dt>من</dt>
                <dd>مجهول</dd>
              </div>
            </dl>
            <p className="envelope-text">شغلك الأسبوع ده كان مميز بجد، وعمرك ما بتاخد حقك في الشكر.</p>
          </div>
          </div>
        </figure>
      </section>

      <section className="steps" aria-labelledby="how">
        <h2 id="how">إزاي بتشتغل</h2>
        <ol>
          <li>
            <strong>اعمل حساب</strong>
            <span>اختار اسم مستخدم، وده هيبقى آخر لينك صفحتك.</span>
          </li>
          <li>
            <strong>شارك اللينك</strong>
            <span>حطه في البايو أو ابعته في جروب.</span>
          </li>
          <li>
            <strong>اقرا رسايلك</strong>
            <span>كل رسالة بتوصلك في صندوقك من غير اسم المرسل.</span>
          </li>
        </ol>
      </section>

      {!user && (
        <section className="cta-band">
          <h2>جاهز تسمع رأيهم؟</h2>
          <Link to="/signup" className="btn btn-primary">
            اعمل صندوقك دلوقتي
          </Link>
        </section>
      )}
    </>
  )
}
