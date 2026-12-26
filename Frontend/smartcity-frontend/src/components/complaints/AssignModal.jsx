import { useState } from 'react';
import { Form, Formik } from 'formik';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAssignComplaint } from '../../hooks/useComplaints.js';
import { useDepartments } from '../../hooks/useDepartments.js';
import { useOfficers } from '../../hooks/useStaff.js';
import { assignSchema } from '../../utils/validation.js';
import { getErrorMessage } from '../../utils/errors.js';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import { FormError, SelectField, TextField } from '../ui/FormFields.jsx';
import { Spinner } from '../ui/States.jsx';

/**
 * A department manager assigns a SUBMITTED / UNDER_REVIEW complaint to an officer.
 * The backend only allows assigning inside the manager's own department.
 *
 * Officers are loaded from GET /officer/all. If the backend restricts that to admins (see README),
 * the request fails and we fall back to typing the officer's user ID.
 */
export default function AssignModal({ complaint, onClose }) {
  const { user } = useAuth();
  const departments = useDepartments();
  const officers = useOfficers({ retry: false });
  const assign = useAssignComplaint();
  const [serverError, setServerError] = useState('');

  const ownDepartmentId = user && user.departmentId ? Number(user.departmentId) : '';
  const manualOfficerId = officers.isError;

  const departmentOptions = (departments.data || []).map((d) => ({ value: d.departmentId, label: d.departmentName }));

  return (
    <Modal title="Assign to an officer" onClose={onClose} locked={assign.isPending}>
      <p className="confirm-text">
        Choose who will handle <strong>{complaint.title}</strong>. The citizen sees the status change to Assigned.
      </p>

      {departments.isLoading || officers.isLoading ? (
        <div className="page-loader"><Spinner /></div>
      ) : (
        <Formik
          initialValues={{ departmentId: ownDepartmentId, officerId: '' }}
          validationSchema={assignSchema}
          onSubmit={async (values) => {
            setServerError('');
            try {
              await assign.mutateAsync({
                complaintId: complaint.complaintId,
                payload: { departmentId: Number(values.departmentId), officerId: Number(values.officerId) },
              });
              onClose();
            } catch (error) {
              setServerError(getErrorMessage(error));
            }
          }}
        >
          {({ values, setFieldValue, isSubmitting }) => {
            const officerOptions = (officers.data || [])
              .filter((o) => Number(o.departmentId) === Number(values.departmentId))
              .map((o) => ({ value: o.userId, label: `${o.name} (${o.email})` }));

            return (
              <Form noValidate className="stack">
                <SelectField
                  name="departmentId"
                  label="Department"
                  required
                  numeric
                  options={departmentOptions}
                  placeholder="Select a department"
                  disabled={Boolean(ownDepartmentId)}
                  hint={ownDepartmentId ? 'You can only assign within your own department.' : 'Choose your own department. The server rejects any other.'}
                  onValueChange={() => setFieldValue('officerId', '')}
                />

                {manualOfficerId ? (
                  <TextField
                    name="officerId"
                    label="Officer user ID"
                    required
                    type="number"
                    min="1"
                    hint="The officer list is not available for your role, so enter the officer's user ID."
                  />
                ) : (
                  <SelectField
                    name="officerId"
                    label="Officer"
                    required
                    numeric
                    options={officerOptions}
                    placeholder={values.departmentId ? 'Select an officer' : 'Select a department first'}
                    disabled={!values.departmentId}
                    hint={values.departmentId && officerOptions.length === 0 ? 'No officers in this department yet. An administrator can add one.' : undefined}
                  />
                )}

                <FormError message={serverError} />

                <div className="modal__foot modal__foot--inline">
                  <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
                    Cancel
                  </Button>
                  <Button type="submit" icon="assign" loading={isSubmitting}>
                    Assign complaint
                  </Button>
                </div>
              </Form>
            );
          }}
        </Formik>
      )}
    </Modal>
  );
}
