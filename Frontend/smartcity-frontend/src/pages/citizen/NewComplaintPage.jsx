import { useState } from 'react';
import { Form, Formik } from 'formik';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCheckDuplicates, useCreateComplaint, useUploadPhoto } from '../../hooks/useComplaints.js';
import { CATEGORIES } from '../../utils/constants.js';
import { complaintSchema } from '../../utils/validation.js';
import { getErrorMessage, statusOf } from '../../utils/errors.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import { SelectField, TextAreaField, TextField } from '../../components/ui/FormFields.jsx';
import MapPicker from '../../components/map/MapPicker.jsx';
import PhotoPicker from '../../components/complaints/PhotoPicker.jsx';
import DuplicateDialog from '../../components/complaints/DuplicateDialog.jsx';

const INITIAL = {
  title: '',
  category: '',
  description: '',
  latitude: '',
  longitude: '',
  locationAddress: '',
  photos: [],
};

const buildPayload = (v, confirmDuplicate = false) => ({
  title: v.title.trim(),
  description: v.description.trim(),
  category: v.category,
  latitude: Number(v.latitude),
  longitude: Number(v.longitude),
  locationAddress: v.locationAddress.trim() || null,
  confirmDuplicate,
});

export default function NewComplaintPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const checkDuplicates = useCheckDuplicates();
  const createComplaint = useCreateComplaint();
  const uploadPhoto = useUploadPhoto();

  // { duplicates, values } while the "already reported?" dialog is open
  const [duplicateState, setDuplicateState] = useState(null);
  const [confirming, setConfirming] = useState(false);

  async function uploadPhotos(complaintId, files) {
    let failed = 0;
    for (const file of files) {
      try {
        await uploadPhoto.mutateAsync({ complaintId, file });
      } catch {
        failed += 1;
      }
    }
    return failed;
  }

  // Creates the complaint, then uploads its photos (the API takes photos as a separate call).
  // Returns true when the complaint was created (or the duplicate dialog took over).
  async function createAndFinish(values, confirmDuplicate) {
    let created;
    try {
      created = await createComplaint.mutateAsync({ userId: user.userId, payload: buildPayload(values, confirmDuplicate) });
    } catch (error) {
      // 409 = the backend found possible duplicates and wants the citizen to confirm.
      if (statusOf(error) === 409 && !confirmDuplicate) {
        const duplicates = await checkDuplicates.mutateAsync(buildPayload(values));
        setDuplicateState({ duplicates, values });
        return false;
      }
      throw error;
    }

    const failed = await uploadPhotos(created.complaintId, values.photos);
    toast.success('Complaint submitted');
    if (failed > 0) {
      toast.error(`${failed} photo${failed > 1 ? 's' : ''} could not be uploaded. You can add them from the complaint page.`);
    }
    navigate(`/complaints/${created.complaintId}`, { replace: true });
    return true;
  }

  async function handleSubmit(values) {
    try {
      // Look for open complaints within 100 m first, so the citizen can decide before submitting.
      const duplicates = await checkDuplicates.mutateAsync(buildPayload(values));
      if (duplicates.length > 0) {
        setDuplicateState({ duplicates, values });
        return;
      }
      await createAndFinish(values, false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleConfirmDuplicate() {
    setConfirming(true);
    try {
      const ok = await createAndFinish(duplicateState.values, true);
      if (ok) setDuplicateState(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setConfirming(false);
    }
  }

  return (
    <div className="page page--narrow">
      <PageHeader
        title="Report an issue"
        subtitle="Tell us what is wrong and where. Pin the exact spot so the right team can find it."
      />

      <Formik initialValues={INITIAL} validationSchema={complaintSchema} onSubmit={handleSubmit}>
        {({ values, errors, touched, setFieldValue, setFieldTouched, isSubmitting }) => (
          <Form noValidate className="stack stack--lg">
            <section className="panel panel--pad stack">
              <h2 className="panel__title">The problem</h2>
              <TextField name="title" label="Title" placeholder="For example: Large pothole near the bus stop" maxLength={120} required />
              <SelectField
                name="category"
                label="Category"
                required
                options={CATEGORIES}
                placeholder="Choose a category"
                hint="Water, electricity and drainage problems are treated as high priority."
              />
              <TextAreaField
                name="description"
                label="Description"
                rows={5}
                maxLength={1000}
                required
                placeholder="What did you see? How long has it been like this? Is anyone at risk?"
              />
            </section>

            <section className="panel panel--pad stack">
              <h2 className="panel__title">Where is it?</h2>
              <MapPicker
                latitude={values.latitude}
                longitude={values.longitude}
                error={(touched.latitude || touched.longitude) && (errors.latitude || errors.longitude)}
                onChange={({ latitude, longitude }) => {
                  setFieldValue('latitude', latitude);
                  setFieldValue('longitude', longitude);
                  setFieldTouched('latitude', true, false);
                  setFieldTouched('longitude', true, false);
                }}
                onAddress={(text) => setFieldValue('locationAddress', text)}
              />
              <TextField
                name="locationAddress"
                label="Address or landmark"
                hint="Filled in from the pin. Edit it if you can describe the place better."
                maxLength={255}
              />
            </section>

            <section className="panel panel--pad">
              <PhotoPicker
                files={values.photos}
                onChange={(files) => setFieldValue('photos', files)}
                error={typeof errors.photos === 'string' ? errors.photos : undefined}
                disabled={isSubmitting}
                label="Photos (optional)"
              />
            </section>

            <div className="form-actions">
              <Button variant="secondary" onClick={() => navigate('/citizen')} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting} icon="check">
                Submit complaint
              </Button>
            </div>
          </Form>
        )}
      </Formik>

      {duplicateState ? (
        <DuplicateDialog
          duplicates={duplicateState.duplicates}
          submitting={confirming}
          onCancel={() => setDuplicateState(null)}
          onConfirm={handleConfirmDuplicate}
        />
      ) : null}
    </div>
  );
}
