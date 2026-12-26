import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Brand from '../../components/layout/Brand.jsx';
import Icon from '../../components/ui/Icon.jsx';
import CountUp, { useInView } from '../../components/ui/CountUp.jsx';
import { StatusBadge } from '../../components/ui/Badges.jsx';
import { CATEGORIES, MAX_PHOTOS } from '../../utils/constants.js';

const CYCLE = ['SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'];
const PINS = [
  { x: 120, y: 150, d: '0.5s' },
  { x: 330, y: 110, d: '0.9s' },
  { x: 250, y: 270, d: '1.3s' },
  { x: 390, y: 320, d: '1.7s' },
];

function CityMap() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % CYCLE.length), 2300);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="lp-map">
      <svg viewBox="0 0 480 420" role="img" aria-label="Map of a city with new reports appearing as pins">
        <path className="lp-river" d="M-10 330C80 290 140 360 240 330S400 250 490 280" />
        {[70, 150, 230, 310].map((y) => <path className="lp-street" key={y} d={`M0 ${y}H480`} />)}
        {[60, 160, 260, 360, 440].map((x) => <path className="lp-street" key={x} d={`M${x} 0V420`} />)}
        <path className="lp-street lp-street--main" d="M0 40L480 380" />
        {PINS.map((p) => (
          <g key={p.x} style={{ '--d': p.d }}>
            <circle className="lp-ripple" cx={p.x} cy={p.y} r="16" />
            <circle className="lp-ripple lp-ripple--2" cx={p.x} cy={p.y} r="16" />
            <g className="lp-pin">
              <path d={`M${p.x} ${p.y + 2}c-14-14-14-34 0-34s14 20 0 34z`} />
              <circle cx={p.x} cy={p.y - 18} r="5" />
            </g>
          </g>
        ))}
      </svg>
      <div className="lp-ticket" aria-live="polite">
        <small>Sample report</small>
        <strong>Pothole on 4th Main Road</strong>
        <StatusBadge status={CYCLE[i]} />
        <span className="lp-ticket__bar"><i style={{ width: `${((i + 1) / CYCLE.length) * 100}%` }} /></span>
      </div>
    </div>
  );
}

const STEPS = [
  ['Report', 'Pin the exact spot, describe the problem and add photos.'],
  ['Assign', 'A department manager sends it to the right officer.'],
  ['Work', 'The officer starts work and every change is logged.'],
  ['Resolve', 'The officer marks it resolved and you can see the full history.'],
];

const FEATURES = [
  ['pin', 'Pin it on the map', 'Drop a pin or search an address, so crews know exactly where to go.'],
  ['search', 'Duplicate check', 'We warn you if someone already reported the same problem nearby.'],
  ['camera', 'Photo proof', `Attach up to ${MAX_PHOTOS} photos to every report.`],
  ['clock', 'Full history', 'Each status change is timestamped, from submitted to resolved.'],
];

const ROLES = [
  ['user', 'Citizens', 'Report issues, add photos, cancel while still open and follow progress.'],
  ['list', 'Officers', 'See assigned complaints, start work and mark them resolved.'],
  ['assign', 'Department managers', 'Review the queue and assign complaints to officers.'],
  ['shield', 'Administrators', 'Run departments, officers and managers, with city-wide charts.'],
];

const FAQ = [
  ['Who can create an account?', 'Anyone can sign up as a citizen. Officers and managers get an email invitation from an administrator.'],
  ['Can I cancel a report?', 'Yes, while it is still Submitted or Under review. After assignment only the city team can update it.'],
  ['What happens to duplicates?', 'Before you submit, nearby similar complaints are shown so you can avoid reporting the same problem twice.'],
];

export default function LandingPage() {
  const [stepsRef, stepsIn] = useInView(0.3);
  return (
    <div className="lp">
      <header className="lp-nav">
        <Link to="/" aria-label="SmartCity Pulse home"><Brand /></Link>
        <nav aria-label="Sections">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#roles">Who it&rsquo;s for</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="lp-nav__cta">
          <Link className="btn btn--ghost btn--sm" to="/login">Sign in</Link>
          <Link className="btn btn--primary btn--sm" to="/register">Get started</Link>
        </div>
      </header>

      <section className="lp-hero">
        <div className="lp-hero__copy">
          <h1>Spot it. Pin it. Watch it get fixed.</h1>
          <p>
            Report potholes, garbage, water leaks and broken street lights in under a minute, then follow the
            complaint until a city officer marks it resolved.
          </p>
          <div className="lp-hero__cta">
            <Link className="btn btn--signal" to="/register"><Icon name="plus" size={16} /><span>Report an issue</span></Link>
            <Link className="btn btn--secondary" to="/login"><span>Sign in</span></Link>
          </div>
        </div>
        <CityMap />
        <svg className="lp-ecg" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 30h420l16-22 22 48 20-36 12 10h710" pathLength="1" />
        </svg>
      </section>

      <div className="lp-marquee" aria-label="Issue categories">
        <ul>
          {[...CATEGORIES, ...CATEGORIES].map((c, i) => (
            <li key={c.value + i} aria-hidden={i >= CATEGORIES.length || undefined}><i />{c.label}</li>
          ))}
        </ul>
      </div>

      <section className="lp-facts">
        {[[CATEGORIES.length, 'issue categories'], [4, 'steps from report to resolved'], [MAX_PHOTOS, 'photos per report'], [4, 'roles in one workflow']].map(([n, l]) => (
          <div key={l}><strong><CountUp to={n} /></strong><span>{l}</span></div>
        ))}
      </section>

      <section className="lp-section" id="how">
        <h2>From complaint to completion</h2>
        <p className="lp-lead">Every report follows the same four-stop line, so you always know where it is.</p>
        <ol className={`lp-steps${stepsIn ? ' is-in' : ''}`} ref={stepsRef}>
          {STEPS.map(([t, d], i) => (
            <li key={t} style={{ '--i': i }}>
              <span className="lp-steps__dot">{i + 1}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="lp-section lp-section--tint" id="features">
        <h2>Built so nothing gets lost</h2>
        <div className="lp-features">
          {FEATURES.map(([ic, t, d]) => (
            <article key={t}>
              <span className="lp-ico"><Icon name={ic} size={22} /></span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-section" id="roles">
        <h2>One city, four ways to help</h2>
        <div className="lp-roles">
          {ROLES.map(([ic, t, d]) => (
            <article key={t}>
              <Icon name={ic} size={22} />
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lp-section lp-section--narrow" id="faq">
        <h2>Questions</h2>
        {FAQ.map(([q, a]) => (
          <details key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>

      <section className="lp-cta">
        <h2>See a problem on your street?</h2>
        <p>Create a free citizen account and file your first report in a minute.</p>
        <Link className="btn btn--signal" to="/register"><span>Create an account</span></Link>
      </section>

      <footer className="lp-foot">
        <Brand />
        <span>&copy; {new Date().getFullYear()} SmartCity Pulse</span>
        <Link to="/login">Sign in</Link>
      </footer>
    </div>
  );
}
