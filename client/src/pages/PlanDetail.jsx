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
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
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

  // Re-run generation with the same profile, then open the new plan.
  const regenerate = async () => {
    if (!plan) return;
    setError('');
    setRegenerating(true);
    try {
      const res = await api.post('/plans/generate', plan.profile);
      navigate(`/plans/${res.data.plan._id}`);
    } catch (err) {
      setError(err.message);
      setRegenerating(false);
    }
  };

  if (loading) return <div className="page-center">Loading plan…</div>;
  if (error && !plan) {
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
        <div className="detail-actions">
          <button className="btn btn-ghost" onClick={regenerate} disabled={regenerating || deleting}>
            {regenerating ? 'Regenerating…' : '↻ Regenerate'}
          </button>
          <button className="btn btn-danger" onClick={remove} disabled={deleting || regenerating}>
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {regenerating ? (
        <div className="form-panel">
          <div className="loading-box">
            <div className="loading-dots">
              <span />
              <span />
              <span />
            </div>
            <p>Regenerating your plan with AI…</p>
            <p className="muted small">This usually takes a few seconds.</p>
          </div>
        </div>
      ) : (
        <PlanView plan={plan} />
      )}
    </div>
  );
}
