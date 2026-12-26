import { useState } from 'react';
import { Form, Formik } from 'formik';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useSignup } from '../../hooks/useAuthApi.js';
import { registerSchema } from '../../utils/validation.js';
import { getErrorMessage, statusOf } from '../../utils/errors.js';
import AuthShell from '../../components/layout/AuthShell.jsx';
import Button from '../../components/ui/Button.jsx';
import { FormError, PasswordField, TextField } from '../../components/ui/FormFields.jsx';

export default function RegisterPage() {
  const signup = useSignup();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  async function handleSubmit(values, { setFieldError }) {
    setServerError('');
    const email = values.email.trim();
    try {
      // confirmPassword is a UI-only field and is not sent to the API.
      await signup.mutateAsync({
        name: values.name.trim(),
        email,
        phoneNumber: values.phoneNumber.trim(),
        password: values.password,
      });
      toast.success('Account created. Sign in to continue.');
      navigate('/login', { replace: true, state: { email } });
    } catch (error) {
      const message = getErrorMessage(error);
      if (statusOf(error) === 409) setFieldError('email', message); // "Email already registered"
      else setServerError(message);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Citizen accounts can report and track problems in the city."
      footer={
        <>
          Already registered? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <Formik
        initialValues={{ name: '', email: '', phoneNumber: '', password: '', confirmPassword: '' }}
        validationSchema={registerSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="stack">
            <TextField name="name" label="Full name" autoComplete="name" required />
            <TextField name="email" label="Email" type="email" autoComplete="email" required />
            <TextField
              name="phoneNumber"
              label="Mobile number"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              autoComplete="tel-national"
              hint="10 digits, without +91"
              required
            />
            <PasswordField
              name="password"
              label="Password"
              autoComplete="new-password"
              hint="At least 8 characters with upper case, lower case and a number"
              required
            />
            <PasswordField name="confirmPassword" label="Confirm password" autoComplete="new-password" required />
            <FormError message={serverError} />
            <Button type="submit" block loading={isSubmitting}>
              Create account
            </Button>
          </Form>
        )}
      </Formik>
    </AuthShell>
  );
}
