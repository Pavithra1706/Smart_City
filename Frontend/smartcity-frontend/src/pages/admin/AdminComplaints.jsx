import { Link } from 'react-router-dom';
import { useAllComplaints } from '../../hooks/useComplaints.js';
import PageHeader from '../../components/ui/PageHeader.jsx';
import ComplaintList from '../../components/complaints/ComplaintList.jsx';

export default function AdminComplaints() {
  const { data, isLoading, error, refetch } = useAllComplaints();
  return (
    <div className="page">
      <PageHeader title="All complaints" subtitle="Search and filter every complaint in the city." />
      <ComplaintList
        complaints={data}
        isLoading={isLoading}
        error={error}
        onRetry={refetch}
        showCitizen
        pageSize={10}
        emptyTitle="No complaints have been reported yet"
        renderActions={(c) => (
          <Link className="btn btn--ghost btn--sm" to={`/complaints/${c.complaintId}`}>
            <span>View</span>
          </Link>
        )}
      />
    </div>
  );
}
