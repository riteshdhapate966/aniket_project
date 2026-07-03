import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client.js';
import PlanView from '../components/PlanView.jsx';

export default function PlanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .get(`/plans/${id}`)
      .then((res) => active && setPlan(res.data.plan))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  const remove = async () => {
    if (!window.confirm('Delete this fitness plan? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/plans/${id}`);
      navigate('/history');
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  if (loading) return <div className="page-center">Loading plan…</div>;
  if (error) {
    return (
      <div className="page-center">
        <div className="alert alert-error">{error}</div>
        <Link to="/history" className="btn btn-ghost">
          Back to History
        </Link>
      </div>
    );
  }

  return (
    <div className="plan-detail">
      <div className="detail-toolbar">
        <Link to="/history" className="btn btn-ghost">
          ← Back
        </Link>
        <button className="btn btn-danger" onClick={remove} disabled={deleting}>
          {deleting ? 'Deleting…' : 'Delete Plan'}
        </button>
      </div>
      <PlanView plan={plan} />
    </div>
  );
}
