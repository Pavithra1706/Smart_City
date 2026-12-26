import { useState } from 'react';
import { Form, Formik } from 'formik';
import { Link, useSearchParams } from 'react-router-dom';
import { useActivateAccount } from '../../hooks/useAuthApi.js';
import { activationSchema } from '../../utils/validation.js';
import { getErrorMessage } from '../../utils/errors.js';
import AuthShell from '../../components/layout/AuthShell.jsx';
import Button, { ButtonLink } from '../../components/ui/Button.jsx';
import { FormError, PasswordField } from '../../components/ui/FormFields.jsx';
import Icon from '../../components/ui/Icon.jsx';

// Officers and department managers are created by an admin and receive an e-mail link:
//   http://localhost:5173/activate-account?token=...
// Here they choose their own password, which also activates the account.
export default function ActivateAccountPage() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const activate = useActivateAccount();
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState('');

  if (!token) {
    return (
      <AuthShell title="Activation link not valid" subtitle="This page needs the link from your activation e-mail.">
        <div className="stack">
          <FormError message="The activation token is missing. Open the link from the e-mail again, or ask an administrator to send a new one." />
          <ButtonLink to="/login" variant="secondary" block>
            Go to sign in
          </ButtonLink>
        </div>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell title="Account activated" subtitle="Your password is set. You can sign in now.">
        <div className="success-note">
          <Icon name="check" size={20} />
          <span>Activation complete.</span>
        </div>
        <ButtonLink to="/login" variant="primary" block>
          Continue to sign in
        </ButtonLink>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Set your password"
      subtitle="Create a password to activate your account. The link works once and expires after 24 hours."
      footer={
        <>
          Already activated? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <Formik
        initialValues={{ password: '', confirmPassword: '' }}
        validationSchema={activationSchema}
        onSubmit={async (values) => {
          setServerError('');
          try {
            await activate.mutateAsync({ token, password: values.password });
            setDone(true);
          } catch (error) {
            setServerError(getErrorMessage(error));
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="stack">
            <PasswordField
              name="password"
              label="New password"
              autoComplete="new-password"
              hint="At least 8 characters with upper case, lower case and a number"
              required
            />
            <PasswordField name="confirmPassword" label="Confirm password" autoComplete="new-password" required />
            <FormError message={serverError} />
            <Button type="submit" block loading={isSubmitting}>
              Activate account
            </Button>
          </Form>
        )}
      </Formik>
    </AuthShell>
  );
}
