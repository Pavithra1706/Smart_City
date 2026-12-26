import { useAuth } from '../../context/AuthContext.jsx';
import { ROLE_HOME } from '../../utils/constants.js';
import { ButtonLink } from '../../components/ui/Button.jsx';
import Icon from '../../components/ui/Icon.jsx';

export default function ForbiddenPage() {
  const { role } = useAuth();
  return (
    <div className="state state--page">
      <Icon name="lock" size={32} />
      <h1>This page is not for your role</h1>
      <p>Your account does not have access to this area.</p>
      <ButtonLink to={ROLE_HOME[role] || '/'} variant="primary">
        Back to your home page
      </ButtonLink>
    </div>
  );
}
