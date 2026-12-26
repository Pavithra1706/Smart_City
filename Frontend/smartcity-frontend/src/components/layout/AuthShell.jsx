import { Link } from 'react-router-dom';
import Brand from './Brand.jsx';

// The one memorable element of the product: a complaint is a journey along a line.
function RouteMap() {
  const stops = [
    { x: 40, y: 170, label: 'Reported', above: false },
    { x: 120, y: 170, label: 'Reviewed', above: false },
    { x: 260, y: 100, label: 'Assigned', above: true },
    { x: 400, y: 170, label: 'In progress', above: false },
    { x: 480, y: 170, label: 'Resolved', above: false },
  ];
  return (
    <svg className="auth-route" viewBox="0 0 520 230" role="img" aria-label="A complaint moves from reported to resolved">
      <path className="auth-route__rail" d="M40 170 H120 L180 100 H340 L400 170 H480" pathLength="1" />
      {stops.map((s, i) => (
        <g className="auth-route__stop" style={{ animationDelay: `${0.5 + i * 0.28}s` }} key={s.label}>
          <circle cx={s.x} cy={s.y} r="9" className={i === stops.length - 1 ? 'is-final' : ''} />
          <text x={s.x} y={s.above ? s.y - 22 : s.y + 30} textAnchor="middle">
            {s.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth__aside">
        <Brand light />
        <div className="auth__pitch">
          <h2>Report a problem. Follow it until it&rsquo;s fixed.</h2>
          <p>
            Potholes, broken street lights, water leaks: pin the spot on the map and watch your
            complaint move from reported to resolved.
          </p>
        </div>
        <RouteMap />
      </aside>

      <main className="auth__main">
        <div className="auth__mobile-brand">
          <Link to="/login" aria-label="SmartCity Pulse home">
            <Brand />
          </Link>
        </div>
        <div className="auth__card">
          <h1>{title}</h1>
          {subtitle ? <p className="auth__sub">{subtitle}</p> : null}
          {children}
          {footer ? <p className="auth__footer">{footer}</p> : null}
        </div>
      </main>
    </div>
  );
}
