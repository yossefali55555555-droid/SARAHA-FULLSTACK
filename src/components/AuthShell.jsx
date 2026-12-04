export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth-side" aria-hidden="true">
        <div className="envelope-stack">
          <div className="envelope airmail">
            <div className="envelope-inner">
              <dl className="envelope-meta">
                <div>
                  <dt>إلى</dt>
                  <dd>صندوقك</dd>
                </div>
                <div>
                  <dt>من</dt>
                  <dd>مجهول</dd>
                </div>
              </dl>
              <p className="envelope-text">أصدق رأي بتسمعه ممكن يجيلك من حد مش هتعرفه.</p>
            </div>
          </div>
        </div>
      </aside>
      <section className="panel auth-panel">
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
        {children}
        {footer}
      </section>
    </div>
  )
}
