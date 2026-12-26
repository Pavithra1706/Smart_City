import { useEffect, useMemo, useRef, useState } from 'react';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { useProfile, useUpdateProfile } from '../../hooks/useAuthApi.js';
import { profileSchema, validateImageFile } from '../../utils/validation.js';
import { getErrorMessage } from '../../utils/errors.js';
import { ROLE_LABEL } from '../../utils/constants.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import Button from '../../components/ui/Button.jsx';
import { ErrorState, PageLoader } from '../../components/ui/States.jsx';
import { ReadOnlyField, TextField } from '../../components/ui/FormFields.jsx';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { data: profile, isLoading, error, refetch } = useProfile(user.userId);
  const update = useUpdateProfile();
  const fileRef = useRef(null);

  const [newImage, setNewImage] = useState(null); // File chosen in this session
  const [removeImage, setRemoveImage] = useState(false);

  const preview = useMemo(() => (newImage ? URL.createObjectURL(newImage) : null), [newImage]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  // Keep the signed-in user (sidebar name/avatar) in step with the server copy.
  useEffect(() => {
    if (profile) {
      updateUser({ name: profile.name, phoneNumber: profile.phoneNumber, profileImgUrl: profile.profileImgUrl });
    }
  }, [profile, updateUser]);

  if (isLoading) return <div className="page"><PageLoader label="Loading your profile" /></div>;
  if (error) return <div className="page"><ErrorState error={error} onRetry={refetch} title="We could not load your profile" /></div>;

  const currentImage = removeImage ? null : preview || profile.profileImgUrl || null;
  const imageChanged = Boolean(newImage) || removeImage;

  function handlePick(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = '';
    if (!file) return;
    const problem = validateImageFile(file);
    if (problem) {
      toast.error(problem);
      return;
    }
    setNewImage(file);
    setRemoveImage(false);
  }

  async function handleSubmit(values, { resetForm }) {
    // Matches PUT /auth/user/update: isChanged=true replaces (or, with no file, removes) the photo.
    const form = new FormData();
    form.append('userId', String(user.userId));
    form.append('name', values.name.trim());
    form.append('phoneNumber', values.phoneNumber.trim());
    form.append('isChanged', String(imageChanged));
    if (newImage) form.append('img', newImage);

    try {
      await update.mutateAsync(form);
      toast.success('Profile updated');
      setNewImage(null);
      setRemoveImage(false);
      resetForm({ values: { name: values.name.trim(), phoneNumber: values.phoneNumber.trim() } });
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  }

  return (
    <div className="page">
      <PageHeader title="My profile" subtitle="Update your name, phone number and photo." />

      <div className="profile">
        <section className="panel profile__photo">
          <Avatar name={profile.name} src={currentImage} size={120} />
          <div className="stack stack--tight">
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handlePick} />
            <Button variant="secondary" icon="camera" onClick={() => fileRef.current && fileRef.current.click()}>
              {currentImage ? 'Change photo' : 'Add a photo'}
            </Button>
            {currentImage ? (
              <Button variant="ghost" icon="trash" onClick={() => { setNewImage(null); setRemoveImage(true); }}>
                Remove photo
              </Button>
            ) : null}
            <p className="field__hint">JPG, PNG or WebP, up to 2 MB.</p>
          </div>
        </section>

        <section className="panel panel--pad">
          <Formik
            enableReinitialize
            initialValues={{ name: profile.name || '', phoneNumber: profile.phoneNumber || '' }}
            validationSchema={profileSchema}
            onSubmit={handleSubmit}
          >
            {({ dirty, isSubmitting }) => (
              <Form noValidate className="stack">
                <ReadOnlyField label="Email" value={profile.email} hint="Your email is your sign-in name and cannot be changed here." />
                <ReadOnlyField label="Role" value={ROLE_LABEL[profile.role] || profile.role} />
                <TextField name="name" label="Full name" autoComplete="name" required />
                <TextField
                  name="phoneNumber"
                  label="Mobile number"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  hint="10 digits, without +91"
                  required
                />
                <div>
                  <Button type="submit" loading={isSubmitting} disabled={!dirty && !imageChanged}>
                    Save changes
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </section>
      </div>
    </div>
  );
}
