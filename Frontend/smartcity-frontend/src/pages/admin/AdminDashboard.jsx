import { Link } from 'react-router-dom';
import { useAllComplaints } from '../../hooks/useComplaints.js';
import { useDepartments } from '../../hooks/useDepartments.js';
import { useManagers, useOfficers } from '../../hooks/useStaff.js';
import { ASSIGNABLE, CATEGORIES, STATUSES } from '../../utils/constants.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatStrip from '../../components/ui/StatStrip.jsx';
import BarList from '../../components/ui/BarList.jsx';
import { ErrorState, PageLoader } from '../../components/ui/States.jsx';
import ComplaintList from '../../components/complaints/ComplaintList.jsx';

// Same colours as the status badges, so charts and badges read as one system.
const STATUS_COLORS = {
  SUBMITTED: '#5b6b8c',
  UNDER_REVIEW: '#7a4fc4',
  ASSIGNED: '#2456c8',
  IN_PROGRESS: '#d98200',
  RESOLVED: '#1e8e4e',
  REJECTED: '#c93b2b',
  CLOSED: '#4b5b5e',
  CANCELLED: '#8b9699',
};

export default function AdminDashboard() {
  const complaintsQuery = useAllComplaints();
  const departments = useDepartments();
  const officers = useOfficers();
  const managers = useManagers();

  if (complaintsQuery.isLoading) return <div className="page"><PageLoader label="Loading the overview" /></div>;
  if (complaintsQuery.error) {
    return <div className="page"><ErrorState error={complaintsQuery.error} onRetry={complaintsQuery.refetch} /></div>;
  }

  const complaints = complaintsQuery.data || [];
  const count = (...statuses) => complaints.filter((c) => statuses.includes(c.status)).length;

  const byStatus = STATUSES.map((s) => ({ label: s.label, value: count(s.value), color: STATUS_COLORS[s.value] }));
  const byCategory = CATEGORIES.map((c) => ({
    label: c.label,
    value: complaints.filter((x) => x.category === c.value).length,
  })).sort((a, b) => b.value - a.value);

  return (
    <div className="page">
      <PageHeader title="City overview" subtitle="Every complaint across all departments." />

      <StatStrip
        items={[
          { label: 'Total complaints', value: complaints.length },
          { label: 'Waiting for assignment', value: complaints.filter((c) => ASSIGNABLE.includes(c.status)).length, tone: 'SUBMITTED' },
          { label: 'In progress', value: count('ASSIGNED', 'IN_PROGRESS'), tone: 'IN_PROGRESS' },
          { label: 'Resolved', value: count('RESOLVED', 'CLOSED'), tone: 'RESOLVED' },
        ]}
      />

      <div className="grid-2">
        <section className="panel panel--pad">
          <h2 className="panel__title">By status</h2>
          <BarList items={byStatus} />
        </section>
        <section className="panel panel--pad">
          <h2 className="panel__title">By category</h2>
          <BarList items={byCategory} />
        </section>
      </div>

      <div className="grid-3">
        <Link className="panel panel--pad link-tile" to="/admin/departments">
          <span className="link-tile__value">{departments.data ? departments.data.length : '-'}</span>
          <span>Departments</span>
        </Link>
        <Link className="panel panel--pad link-tile" to="/admin/officers">
          <span className="link-tile__value">{officers.data ? officers.data.length : '-'}</span>
          <span>Officers</span>
        </Link>
        <Link className="panel panel--pad link-tile" to="/admin/managers">
          <span className="link-tile__value">{managers.data ? managers.data.length : '-'}</span>
          <span>Department managers</span>
        </Link>
      </div>

      <section className="stack">
        <div className="section-head">
          <h2>Latest complaints</h2>
          <Link to="/admin/complaints">See all</Link>
        </div>
        <ComplaintList complaints={complaints.slice(0, 50)} pageSize={5} showCitizen />
      </section>
    </div>
  );
}
