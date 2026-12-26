import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_HOME } from '../../utils/constants.js';
import { ButtonLink } from '../../components/ui/Button.jsx';
import Icon from '../../components/ui/Icon.jsx';

export default function NotFoundPage() {
  const { isAuthenticated, role } = useAuth();
  return (
    <div className="state state--page">
      <Icon name="pin" size={32} />
      <h1>We could not find that page</h1>
      <p>The link may be old, or the page may have moved.</p>
      <ButtonLink to={isAuthenticated ? ROLE_HOME[role] || '/' : '/login'} variant="primary">
        {isAuthenticated ? 'Back to your home page' : 'Go to sign in'}
      </ButtonLink>
      {!isAuthenticated ? (
        <p>
          or <Link to="/register">create an account</Link>
        </p>
      ) : null}
    </div>
  );
}
