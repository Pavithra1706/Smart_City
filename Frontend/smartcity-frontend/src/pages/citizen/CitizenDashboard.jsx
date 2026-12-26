import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCitizenComplaints } from '../../hooks/useComplaints.js';
import { FINISHED_STATUSES } from '../../utils/constants.js';
import { firstName } from '../../utils/format.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import StatStrip from '../../components/ui/StatStrip.jsx';
import { ButtonLink } from '../../components/ui/Button.jsx';
import ComplaintList from '../../components/complaints/ComplaintList.jsx';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useCitizenComplaints(user.userId);
  const complaints = data || [];

  const count = (...statuses) => complaints.filter((c) => statuses.includes(c.status)).length;
  const open = complaints.filter((c) => !FINISHED_STATUSES.includes(c.status)).length;

  return (
    <div className="page">
      <PageHeader
        title={`Hello, ${firstName(user.name)}`}
        subtitle="Here is where your reports stand."
        actions={
          <ButtonLink to="/citizen/new" variant="signal" icon="plus">
            Report an issue
          </ButtonLink>
        }
      />

      {!isLoading && !error ? (
        <StatStrip
          items={[
            { label: 'Reported', value: complaints.length },
            { label: 'Still open', value: open, tone: 'ASSIGNED' },
            { label: 'Being worked on', value: count('ASSIGNED', 'IN_PROGRESS'), tone: 'IN_PROGRESS' },
            { label: 'Resolved', value: count('RESOLVED', 'CLOSED'), tone: 'RESOLVED' },
          ]}
        />
      ) : null}

      <ComplaintList
        complaints={complaints}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        pageSize={5}
        emptyTitle="You have not reported anything yet"
        emptyText="See a pothole, a broken light or a leak? Report it and follow it here."
        emptyAction={
          <ButtonLink to="/citizen/new" variant="primary" icon="plus">
            Report your first issue
          </ButtonLink>
        }
      />

      {complaints.length > 5 ? (
        <p className="muted">
          <Link to="/citizen/complaints">See all {complaints.length} complaints</Link>
        </p>
      ) : null}
    </div>
  );
}
