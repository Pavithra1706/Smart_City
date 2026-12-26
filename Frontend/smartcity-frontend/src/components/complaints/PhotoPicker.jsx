import { useEffect, useMemo, useRef } from 'react';
import toast from 'react-hot-toast';
import { MAX_PHOTOS } from '../../utils/constants.js';
import { validateImageFile } from '../../utils/validation.js';
import Icon from '../ui/Icon.jsx';

// Presentational: the parent owns the `files` array (Formik field or local state).
export default function PhotoPicker({ files, onChange, max = MAX_PHOTOS, error, disabled = false, label = 'Photos' }) {
  const inputRef = useRef(null);

  const previews = useMemo(() => files.map((file) => ({ file, url: URL.createObjectURL(file) })), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);

  function handleSelect(event) {
    const picked = Array.from(event.target.files || []);
    event.target.value = ''; // allow picking the same file again
    if (picked.length === 0) return;

    const accepted = [];
    picked.forEach((file) => {
      const problem = validateImageFile(file);
      if (problem) toast.error(problem);
      else accepted.push(file);
    });

    if (files.length + accepted.length > max) toast.error(`You can attach up to ${max} photos.`);
    onChange([...files, ...accepted].slice(0, max));
  }

  const remove = (index) => onChange(files.filter((_, i) => i !== index));
  const full = files.length >= max;

  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <span className="field__label">{label}</span>
      <div className="picker">
        <button type="button" className="picker__drop" onClick={() => inputRef.current && inputRef.current.click()} disabled={disabled || full}>
          <Icon name="camera" size={22} />
          <span>{full ? 'Photo limit reached' : 'Add photos'}</span>
          <small>Images up to 2 MB each, {max} at most</small>
        </button>
        <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={handleSelect} />

        {previews.length > 0 ? (
          <ul className="picker__thumbs">
            {previews.map((p, i) => (
              <li className="thumb" key={`${p.file.name}-${i}`}>
                <img src={p.url} alt={p.file.name} />
                <button type="button" className="thumb__remove" onClick={() => remove(i)} disabled={disabled} aria-label={`Remove ${p.file.name}`}>
                  <Icon name="x" size={14} />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {error ? (
        <p className="field__error" role="alert">{error}</p>
      ) : null}
    </div>
  );
}
