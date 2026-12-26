import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAllComplaints } from '../../hooks/useComplaints.js';
import { ASSIGNABLE } from '../../utils/constants.js';
import { firstName } from '../../utils/format.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatStrip from '../../components/ui/StatStrip.jsx';
import Button from '../../components/ui/Button.jsx';
import ComplaintList from '../../components/complaints/ComplaintList.jsx';
import AssignModal from '../../components/complaints/AssignModal.jsx';

const TABS = [
  { id: 'queue', label: 'Needs assignment' },
  { id: 'all', label: 'All complaints' },
];

export default function ManagerDashboard() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useAllComplaints();
  const [tab, setTab] = useState('queue');
  const [target, setTarget] = useState(null);

  const complaints = data || [];
  const queue = complaints.filter((c) => ASSIGNABLE.includes(c.status));
  const count = (...statuses) => complaints.filter((c) => statuses.includes(c.status)).length;

  return (
    <div className="page">
      <PageHeader
        title={`Complaints queue`}
        subtitle={`${firstName(user.name)}, assign new complaints to officers in your department.`}
      />

      {!isLoading && !error ? (
        <StatStrip
          items={[
            { label: 'Needs assignment', value: queue.length, tone: 'SUBMITTED' },
            { label: 'Assigned', value: count('ASSIGNED'), tone: 'ASSIGNED' },
            { label: 'In progress', value: count('IN_PROGRESS'), tone: 'IN_PROGRESS' },
            { label: 'Resolved', value: count('RESOLVED', 'CLOSED'), tone: 'RESOLVED' },
          ]}
        />
      ) : null}

      <div className="tabs" role="tablist" aria-label="Complaint views">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`tab${tab === t.id ? ' is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            {t.id === 'queue' ? <span className="tab__count">{queue.length}</span> : null}
          </button>
        ))}
      </div>

      <ComplaintList
        key={tab}
        complaints={tab === 'queue' ? queue : complaints}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        showCitizen
        emptyTitle={tab === 'queue' ? 'Queue is clear' : 'No complaints yet'}
        emptyText={tab === 'queue' ? 'Every complaint has been assigned. New ones will appear here.' : undefined}
        renderActions={(c) => (
          <>
            <Link className="btn btn--ghost btn--sm" to={`/complaints/${c.complaintId}`}>
              <span>View</span>
            </Link>
            {ASSIGNABLE.includes(c.status) ? (
              <Button size="sm" icon="assign" onClick={() => setTarget(c)}>
                Assign
              </Button>
            ) : null}
          </>
        )}
      />

      {target ? <AssignModal complaint={target} onClose={() => setTarget(null)} /> : null}
    </div>
  );
}
