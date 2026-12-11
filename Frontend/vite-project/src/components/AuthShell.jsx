export default function AuthShell({ title, sub, children }) {
  return (
    <div className="auth">
      <aside className="auth-art">
        <span className="brand light">Nutrify</span>
        <p className="auth-quote">Know what's on your plate, one meal at a time.</p>
        <div className="plate-deco" aria-hidden="true"><span /><span /><span /></div>
      </aside>
      <section className="auth-form">
        <h1>{title}</h1>
        <p className="muted">{sub}</p>
        {children}
      </section>
    </div>
  );
}
