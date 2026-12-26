import { useState } from 'react';
import { Form, Formik } from 'formik';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSignin } from '../../hooks/useAuthApi.js';
import { loginSchema } from '../../utils/validation.js';
import { getErrorMessage } from '../../utils/errors.js';
import { firstName } from '../../utils/format.js';
import { ROLE_HOME } from '../../utils/constants.js';
import AuthShell from '../../components/layout/AuthShell.jsx';
import Button from '../../components/ui/Button.jsx';
import { FormError, PasswordField, TextField } from '../../components/ui/FormFields.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const signin = useSignin();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  // Come back to a complaint link after signing in; everything else goes to the role's home.
  const from = location.state && location.state.from ? location.state.from.pathname : '';
  const prefillEmail = (location.state && location.state.email) || '';

  async function handleSubmit(values) {
    setServerError('');
    try {
      const data = await signin.mutateAsync({ email: values.email.trim(), password: values.password });
      login(data);
      toast.success(`Welcome back, ${firstName(data.user.name)}`);
      const target = from.startsWith('/complaints/') ? from : ROLE_HOME[data.user.role] || '/';
      navigate(target, { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Use the email address you registered with."
      footer={
        <>
          New to SmartCity Pulse? <Link to="/register">Create a citizen account</Link>
        </>
      }
    >
      <Formik initialValues={{ email: prefillEmail, password: '' }} validationSchema={loginSchema} onSubmit={handleSubmit}>
        {({ isSubmitting }) => (
          <Form noValidate className="stack">
            <TextField name="email" label="Email" type="email" autoComplete="email" required />
            <PasswordField name="password" label="Password" autoComplete="current-password" required />
            <FormError message={serverError} />
            <Button type="submit" block loading={isSubmitting}>
              Sign in
            </Button>
          </Form>
        )}
      </Formik>
    </AuthShell>
  );
}
