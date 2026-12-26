import { useMemo, useState } from 'react';
import { Form, Formik } from 'formik';
import toast from 'react-hot-toast';
import { useDepartments } from '../../hooks/useDepartments.js';
import { useDeleteStaff, useSaveStaff, useStaffList } from '../../hooks/useStaff.js';
import { staffSchema } from '../../utils/validation.js';
import { getErrorMessage, statusOf } from '../../utils/errors.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { EmptyState, ErrorState, PageLoader } from '../../components/ui/States.jsx';
import { FormError, SelectField, TextField } from '../../components/ui/FormFields.jsx';

const COPY = {
  officer: {
    title: 'Officers',
    subtitle: 'Field staff who resolve the complaints assigned to them.',
    noun: 'officer',
    emptyTitle: 'No officers yet',
    icon: 'users',
  },
  manager: {
    title: 'Department managers',
    subtitle: 'Managers who assign complaints to officers in their department.',
    noun: 'department manager',
    emptyTitle: 'No department managers yet',
    icon: 'shield',
  },
};

function StaffForm({ kind, person, departments, onClose }) {
  const copy = COPY[kind];
  const save = useSaveStaff(kind);
  const [serverError, setServerError] = useState('');
  const editing = Boolean(person);

  return (
    <Modal title={editing ? `Edit ${copy.noun}` : `Add a ${copy.noun}`} onClose={onClose} locked={save.isPending}>
      <Formik
        initialValues={{
          name: person?.name || '',
          email: person?.email || '',
          phoneNumber: person?.phoneNumber || '',
          departmentId: person?.departmentId || '',
        }}
        validationSchema={staffSchema}
        onSubmit={async (values, { setFieldError }) => {
          setServerError('');
          const payload = {
            name: values.name.trim(),
            email: values.email.trim(),
            phoneNumber: values.phoneNumber.trim(),
            departmentId: Number(values.departmentId),
          };
          try {
            await save.mutateAsync({ id: person?.userId, payload });
            toast.success(editing ? 'Changes saved' : `Added. An activation link was emailed to ${payload.email}.`);
            onClose();
          } catch (error) {
            const message = getErrorMessage(error);
            if (statusOf(error) === 409) setFieldError('email', message);
            else setServerError(message);
          }
        }}
      >
        {({ isSubmitting }) => (
          <Form noValidate className="stack">
            <TextField name="name" label="Full name" required />
            <TextField name="email" label="Email" type="email" required />
            <TextField name="phoneNumber" label="Mobile number" type="tel" inputMode="numeric" maxLength={10} hint="10 digits, without +91" required />
            <SelectField
              name="departmentId"
              label="Department"
              required
              numeric
              options={departments.map((d) => ({ value: d.departmentId, label: d.departmentName }))}
              placeholder="Select a department"
            />
            {!editing ? (
              <p className="note">
                <Icon name="mail" size={16} />
                <span>They will get an email with a link to set their own password. The link expires after 24 hours.</span>
              </p>
            ) : null}
            <FormError message={serverError} />
            <div className="modal__foot modal__foot--inline">
              <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>{editing ? 'Save changes' : `Add ${copy.noun}`}</Button>
            </div>
          </Form>
        )}
      </Formik>
    </Modal>
  );
}

// One screen for both officers and department managers (they have identical fields).
export default function StaffPage({ kind }) {
  const copy = COPY[kind];
  const list = useStaffList(kind);
  const departmentsQuery = useDepartments();
  const remove = useDeleteStaff(kind);

  const [editing, setEditing] = useState(null); // 'new' | person
  const [deleting, setDeleting] = useState(null);
  const [q, setQ] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  const departments = departmentsQuery.data || [];
  const rows = useMemo(() => {
    const text = q.trim().toLowerCase();
    return (list.data || []).filter((p) => {
      if (departmentId && Number(p.departmentId) !== Number(departmentId)) return false;
      if (!text) return true;
      return [p.name, p.email, p.phoneNumber].filter(Boolean).some((v) => v.toLowerCase().includes(text));
    });
  }, [list.data, q, departmentId]);

  function openAdd() {
    if (departments.length === 0) {
      toast.error('Add a department first, then you can add people to it.');
      return;
    }
    setEditing('new');
  }

  function confirmDelete() {
    remove.mutate(deleting.userId, {
      onSuccess: () => {
        toast.success(`${deleting.name} was removed`);
        setDeleting(null);
      },
      onError: (e) => {
        toast.error(
          statusOf(e) >= 500
            ? `${deleting.name} cannot be removed while complaints are still linked to them.`
            : getErrorMessage(e)
        );
        setDeleting(null);
      },
    });
  }

  return (
    <div className="page">
      <PageHeader
        title={copy.title}
        subtitle={copy.subtitle}
        actions={<Button icon="plus" onClick={openAdd}>Add {copy.noun}</Button>}
      />

      {list.isLoading || departmentsQuery.isLoading ? (
        <PageLoader label={`Loading ${copy.title.toLowerCase()}`} />
      ) : list.error ? (
        <ErrorState error={list.error} onRetry={list.refetch} title={`We could not load ${copy.title.toLowerCase()}`} />
      ) : (list.data || []).length === 0 ? (
        <EmptyState
          icon={copy.icon}
          title={copy.emptyTitle}
          text="They sign in after activating their account from the email link."
          action={<Button icon="plus" onClick={openAdd}>Add {copy.noun}</Button>}
        />
      ) : (
        <div className="panel">
          <div className="toolbar">
            <div className="toolbar__search">
              <Icon name="search" size={16} />
              <input type="search" className="input" placeholder="Search name, email or phone" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
            </div>
            <select className="select" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} aria-label="Filter by department">
              <option value="">All departments</option>
              {departments.map((d) => (
                <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>
              ))}
            </select>
          </div>

          {rows.length === 0 ? (
            <EmptyState icon="search" title="No one matches" text="Try a different search or department." />
          ) : (
            <div className="table-wrap">
              <table className="table table--stack">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.userId}>
                      <td data-label="Name"><strong>{p.name}</strong></td>
                      <td data-label="Email">{p.email}</td>
                      <td data-label="Phone">{p.phoneNumber}</td>
                      <td data-label="Department">{p.departmentName || 'Not set'}</td>
                      <td className="col-actions" data-label="Actions">
                        <div className="row-actions">
                          <Button variant="ghost" size="sm" icon="edit" onClick={() => setEditing(p)}>Edit</Button>
                          <Button variant="ghost" size="sm" icon="trash" onClick={() => setDeleting(p)}>Delete</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {editing ? (
        <StaffForm kind={kind} person={editing === 'new' ? null : editing} departments={departments} onClose={() => setEditing(null)} />
      ) : null}

      {deleting ? (
        <ConfirmDialog
          title={`Remove ${deleting.name}?`}
          confirmLabel={`Remove ${copy.noun}`}
          cancelLabel="Keep"
          tone="danger"
          loading={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={confirmDelete}
        >
          <p>Their account is deleted and they can no longer sign in. This cannot be undone.</p>
        </ConfirmDialog>
      ) : null}
    </div>
  );
}
