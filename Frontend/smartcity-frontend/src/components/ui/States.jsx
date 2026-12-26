import Icon from './Icon.jsx';
import Button from './Button.jsx';
import { getErrorMessage } from '../../utils/errors.js';

export function Spinner({ size = 22 }) {
  return <span className="spinner" style={{ width: size, height: size }} role="status" aria-label="Loading" />;
}

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="page-loader" role="status">
      <Spinner size={28} />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({ error, onRetry, title = 'We could not load this' }) {
  return (
    <div className="state state--error" role="alert">
      <Icon name="alert" size={28} />
      <h3>{title}</h3>
      <p>{getErrorMessage(error)}</p>
      {onRetry ? (
        <Button variant="secondary" icon="refresh" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, text, action, icon = 'list' }) {
  return (
    <div className="state">
      <Icon name={icon} size={28} />
      <h3>{title}</h3>
      {text ? <p>{text}</p> : null}
      {action || null}
    </div>
  );
}
