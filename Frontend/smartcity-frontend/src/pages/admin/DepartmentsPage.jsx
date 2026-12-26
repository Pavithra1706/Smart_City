import { useState } from 'react';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { useDeleteDepartment, useDepartments, useSaveDepartment } from '../../hooks/useDepartments.js';
import { departmentSchema } from '../../utils/validation.js';
import { getErrorMessage, statusOf } from '../../utils/errors.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States.jsx';
import { FormError, TextAreaField, TextField } from '../../components/ui/FormFields.jsx';

function DepartmentForm({ department, onClose }) {
  const save = useSaveDepartment();
  const [serverError, setServerError] = useState('');
  const editing = Boolean(department);

  return (
    <Modal title={editing ? 'Edit department' : 'Add a department'} onClose={onClose} locked={save.isPending}>
      <Formik
        initialValues={{ departmentName: department?.departmentName || '', description: department?.description || '' }}
        validationSchema={departmentSchema}
        onSubmit={async (values, { setFieldError }) => {
          setServerError('');
          try {
            await save.mutateAsync({
              id: department?.departmentId,
              payload: { departmentName: values.departmentName.trim(), description: values.description.trim() },
            });
            toast.success(editing ? 'Department updated' : 'Department added');
            onClose();
          } catch (error) {
            const message = getErrorMessage(error);
            if (statusOf(error) === 409) setFieldError('departmentName', message);
            else setServerError(message);
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="stack">
            <TextField name="departmentName" label="Department name" placeholder="For example: Water Supply" required />
            <TextAreaField name="description" label="Description" rows={4} maxLength={500} required hint="What this department is responsible for." />
            <FormError message={serverError} />
            <div className="modal__foot modal__foot--inline">
              <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>{editing ? 'Save changes' : 'Add department'}</Button>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
}

export default function DepartmentsPage() {
  const { data, isLoading, error, refetch } = useDepartments();
  const remove = useDeleteDepartment();
  const [editing, setEditing] = useState(null); // 'new' | department
  const [deleting, setDeleting] = useState(null);

  function confirmDelete() {
    remove.mutate(deleting.departmentId, {
      onSuccess: () => {
        toast.success('Department deleted');
        setDeleting(null);
      },
      onError: (e) => {
        // A department that still has staff or complaints cannot be removed (database constraint).
        const fallback = 'This department is still in use by staff or complaints, so it cannot be deleted.';
        toast.error(statusOf(e) >= 500 ? fallback : getErrorMessage(e, fallback));
        setDeleting(null);
      },
    });
  }

  return (
    <div className="page">
      <PageHeader
        title="Departments"
        subtitle="The teams that complaints are routed to."
        actions={<Button icon="plus" onClick={() => setEditing('new')}>Add department</Button>}
      />

      {isLoading ? (
        <PageLoader label="Loading departments" />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} title="We could not load departments" />
      ) : data.length === 0 ? (
        <EmptyState
          icon="building"
          title="No departments yet"
          text="Add a department first. You need one before you can add officers or managers."
          action={<Button icon="plus" onClick={() => setEditing('new')}>Add department</Button>}
        />
      ) : (
        <div className="panel">
          <div className="table-wrap">
            <table className="table table--stack">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Description</th>
                  <th className="col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.departmentId}>
                    <td data-label="Department"><strong>{d.departmentName}</strong></td>
                    <td data-label="Description" className="cell-wide">{d.description}</td>
                    <td className="col-actions" data-label="Actions">
                      <div className="row-actions">
                        <Button variant="ghost" size="sm" icon="edit" onClick={() => setEditing(d)}>Edit</Button>
                        <Button variant="ghost" size="sm" icon="trash" onClick={() => setDeleting(d)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing ? <DepartmentForm department={editing === 'new' ? null : editing} onClose={() => setEditing(null)} /> : null}

      {deleting ? (
        <ConfirmDialog
          title={`Delete ${deleting.departmentName}?`}
          confirmLabel="Delete department"
          cancelLabel="Keep department"
          tone="danger"
          loading={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={confirmDelete}
        >
          <p>This removes the department permanently. It cannot be deleted while staff or complaints still use it.</p>
        </ConfirmDialog>
      ) : null}
    </div>
  );
}
