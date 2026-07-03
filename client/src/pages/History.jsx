import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client.js';

export default function History() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/plans');
      setPlans(res.data.plans);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this fitness plan? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await api.delete(`/plans/${id}`);
      setPlans((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <div className="page-center">Loading your plans…</div>;

  return (
    <div className="history">
      <div className="history-head">
        <div>
          <h1>Your Fitness Plans</h1>
          <p className="muted">{plans.length} saved plan{plans.length === 1 ? '' : 's'}</p>
        </div>
        <Link to="/dashboard" className="btn btn-primary">
          + Create New Plan
        </Link>
      </div>
      {error && <div className="alert alert-error">{error}</div>}

      {plans.length === 0 ? (
        <div className="empty-state">
          <div className="empty-emoji">📭</div>
          <p>You haven't generated any plans yet.</p>
          <Link to="/dashboard" className="btn btn-primary">
            Generate your first plan
          </Link>
        </div>
      ) : (
        <div className="plan-list">
          {plans.map((p, i) => (
            <div key={p._id} className="plan-card" style={{ animationDelay: `${i * 0.06}s` }}>
              <div className="plan-card-body">
                <h3>{p.profile?.fitnessGoal}</h3>
                <p className="muted">
                  {p.profile?.name} · {p.profile?.activityLevel} · {p.profile?.workoutDaysPerWeek} days/week
                </p>
                <p className="muted small">
                  {p.dailyCalories} kcal/day · {new Date(p.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="plan-card-actions">
                <Link to={`/plans/${p._id}`} className="btn btn-ghost">
                  View
                </Link>
                <button
                  className="btn btn-danger"
                  onClick={() => remove(p._id)}
                  disabled={deletingId === p._id}
                >
                  {deletingId === p._id ? 'Deleting…' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
