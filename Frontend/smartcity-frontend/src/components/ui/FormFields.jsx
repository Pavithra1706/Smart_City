import { useState } from 'react';
import { useField } from 'formik';
import Icon from './Icon.jsx';

// Formik-connected inputs. Errors only appear after the field has been touched (or submit was attempted).

function Field({ name, label, hint, required, children, meta, id }) {
  const showError = Boolean(meta.touched && meta.error);
  return (
    <div className={`field${showError ? ' field--error' : ''}`}>
      {label && (
        <label className="field__label" htmlFor={id}>
          {label}
          {required ? <span className="field__req" aria-hidden="true"> *</span> : null}
        </label>
      )}
      {children}
      {showError ? (
        <p className="field__error" role="alert" id={`${id}-error`}>
          {meta.error}
        </p>
      ) : hint ? (
        <p className="field__hint" id={`${id}-hint`}>{hint}</p>
      ) : null}
    </div>
  );
}

const describedBy = (id, meta, hint) =>
  meta.touched && meta.error ? `${id}-error` : hint ? `${id}-hint` : undefined;

export function TextField({ name, label, hint, required, type = 'text', ...rest }) {
  const [field, meta] = useField(name);
  const id = `f-${name}`;
  return (
    <Field name={name} label={label} hint={hint} required={required} meta={meta} id={id}>
      <input
        id={id}
        className="input"
        type={type}
        aria-invalid={Boolean(meta.touched && meta.error)}
        aria-describedby={describedBy(id, meta, hint)}
        {...field}
        value={field.value ?? ''}
        {...rest}
      />
    </Field>
  );
}

export function PasswordField({ name, label, hint, required, autoComplete }) {
  const [field, meta] = useField(name);
  const [visible, setVisible] = useState(false);
  const id = `f-${name}`;
  return (
    <Field name={name} label={label} hint={hint} required={required} meta={meta} id={id}>
      <div className="input-wrap">
        <input
          id={id}
          className="input input--has-button"
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          aria-invalid={Boolean(meta.touched && meta.error)}
          aria-describedby={describedBy(id, meta, hint)}
          {...field}
          value={field.value ?? ''}
        />
        <button
          type="button"
          className="input-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} size={18} />
        </button>
      </div>
    </Field>
  );
}

export function TextAreaField({ name, label, hint, required, maxLength, rows = 4, ...rest }) {
  const [field, meta] = useField(name);
  const id = `f-${name}`;
  const length = (field.value || '').length;
  return (
    <Field name={name} label={label} hint={hint} required={required} meta={meta} id={id}>
      <textarea
        id={id}
        className="textarea"
        rows={rows}
        aria-invalid={Boolean(meta.touched && meta.error)}
        aria-describedby={describedBy(id, meta, hint)}
        {...field}
        value={field.value ?? ''}
        {...rest}
      />
      {maxLength ? (
        <p className={`counter${length > maxLength ? ' counter--over' : ''}`}>
          {length} / {maxLength}
        </p>
      ) : null}
    </Field>
  );
}

// options: [{ value, label }]. numeric: store the selection as a Number (for ids).
export function SelectField({
  name,
  label,
  hint,
  required,
  options,
  placeholder = 'Select',
  numeric = false,
  onValueChange,
  disabled,
}) {
  const [field, meta, helpers] = useField(name);
  const id = `f-${name}`;

  function handleChange(event) {
    const raw = event.target.value;
    const next = raw === '' ? '' : numeric ? Number(raw) : raw;
    helpers.setValue(next);
    if (onValueChange) onValueChange(next);
  }

  return (
    <Field name={name} label={label} hint={hint} required={required} meta={meta} id={id}>
      <select
        id={id}
        className="select"
        name={name}
        value={field.value ?? ''}
        onChange={handleChange}
        onBlur={field.onBlur}
        disabled={disabled}
        aria-invalid={Boolean(meta.touched && meta.error)}
        aria-describedby={describedBy(id, meta, hint)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

// A plain (non-Formik) read-only row used for values that cannot be edited.
export function ReadOnlyField({ label, value, hint }) {
  const id = `ro-${label.replace(/\s+/g, '-').toLowerCase()}`;
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      <input id={id} className="input" value={value ?? ''} readOnly disabled />
      {hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <div className="form-error" role="alert">
      <Icon name="alert" size={18} />
      <span>{message}</span>
    </div>
  );
}
