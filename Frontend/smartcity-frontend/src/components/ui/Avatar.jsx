import { initials } from '../../utils/format.js';

export default function Avatar({ name, src, size = 36 }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) };
  if (src) {
    return <img className="avatar" src={src} alt="" style={style} />;
  }
  return (
    <span className="avatar avatar--initials" style={style} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
