import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';

export default function Modal({ title, onClose, children, footer, wide = false, locked = false, labelledBy }) {
  const dialogRef = useRef(null);
  // Keep the latest callbacks in a ref so the effect below runs once (on open) and never
  // steals focus from an input while the parent re-renders.
  const latest = useRef({ onClose, locked });
  latest.current = { onClose, locked };

  // Close on Escape, lock page scroll, and move focus into the dialog.
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const onKey = (event) => {
      if (event.key === 'Escape' && !latest.current.locked) latest.current.onClose();
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (dialogRef.current) dialogRef.current.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      if (previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
    };
  }, []);

  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !locked) onClose();
      }}
    >
      <div
        className={`modal${wide ? ' modal--wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy || 'modal-title'}
        tabIndex={-1}
        ref={dialogRef}
      >
        <div className="modal__head">
          <h2 id={labelledBy || 'modal-title'}>{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} disabled={locked} aria-label="Close dialog">
            <Icon name="x" />
          </button>
        </div>
        <div className="modal__body">{children}</div>
        {footer ? <div className="modal__foot">{footer}</div> : null}
      </div>
    </div>,
    document.body
  );
}
