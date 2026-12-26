import { STATUSES, STATUS_ROUTE, labelFor } from '../../utils/constants.js';

// A complaint's progress drawn as a line with stations. Completed stations are solid,
// the current one is ringed, upcoming ones are dashed.
export default function StatusLine({ status }) {
  const off = status === 'CANCELLED' || status === 'REJECTED';
  const index = status === 'CLOSED' ? STATUS_ROUTE.length - 1 : STATUS_ROUTE.indexOf(status);

  return (
    <div className="route-wrap">
      <ol className={`route${off ? ' route--off' : ''}`} aria-label="Complaint progress">
        {STATUS_ROUTE.map((stop, i) => {
          const state = off ? 'off' : i < index ? 'done' : i === index ? 'current' : 'next';
          return (
            <li
              key={stop}
              className={`route__stop route__stop--${state}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <span className="route__dot" />
              <span className="route__name">{labelFor(STATUSES, stop)}</span>
            </li>
          );
        })}
      </ol>
      {off ? (
        <p className={`route__note status--${status}`}>
          <i className="badge__dot" aria-hidden="true" />
          This complaint was {status === 'CANCELLED' ? 'cancelled' : 'rejected'}, so it will not move any further.
        </p>
      ) : null}
      {status === 'CLOSED' ? (
        <p className="route__note status--CLOSED">
          <i className="badge__dot" aria-hidden="true" />
          This complaint has been closed.
        </p>
      ) : null}
    </div>
  );
}
