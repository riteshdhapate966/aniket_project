import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import PlanView from '../components/PlanView.jsx';

const EMPTY = {
  name: '',
  age: '',
  gender: 'Male',
  height: '',
  weight: '',
  fitnessGoal: 'Weight Loss',
  activityLevel: 'Beginner',
  workoutDaysPerWeek: 3,
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ ...EMPTY, name: user?.name || '' });
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const generate = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/plans/generate', {
        ...form,
        age: Number(form.age),
        height: Number(form.height),
        weight: Number(form.weight),
        workoutDaysPerWeek: Number(form.workoutDaysPerWeek),
      });
      setPlan(res.data.plan);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    generate();
  };

  return (
    <div className="dashboard">
      <div className="form-panel">
        <h1>Your Fitness Profile</h1>
        <p className="muted">Fill in your details and let AI build a personalized plan.</p>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={onSubmit} className="profile-form">
          <label>
            Name
            <input name="name" value={form.name} onChange={onChange} required />
          </label>

          <div className="form-row">
            <label>
              Age
              <input type="number" name="age" value={form.age} onChange={onChange} min="10" max="100" required />
            </label>
            <label>
              Gender
              <select name="gender" value={form.gender} onChange={onChange}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </label>
          </div>

          <div className="form-row">
            <label>
              Height (cm)
              <input type="number" name="height" value={form.height} onChange={onChange} min="50" max="300" required />
            </label>
            <label>
              Weight (kg)
              <input type="number" name="weight" value={form.weight} onChange={onChange} min="20" max="400" required />
            </label>
          </div>

          <label>
            Fitness Goal
            <select name="fitnessGoal" value={form.fitnessGoal} onChange={onChange}>
              <option>Weight Loss</option>
              <option>Muscle Gain</option>
              <option>General Fitness</option>
            </select>
          </label>

          <label>
            Activity Level
            <select name="activityLevel" value={form.activityLevel} onChange={onChange}>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </label>

          <label>
            Workout Days per Week: <strong>{form.workoutDaysPerWeek}</strong>
            <input
              type="range"
              name="workoutDaysPerWeek"
              value={form.workoutDaysPerWeek}
              onChange={onChange}
              min="1"
              max="7"
            />
          </label>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Generating…' : plan ? 'Regenerate Plan' : 'Generate Plan'}
            </button>
            {plan && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate(`/plans/${plan._id}`)}
              >
                Open Saved Plan
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="result-panel">
        {loading && (
          <div className="loading-box">
            <div className="spinner" />
            <p>Crafting your personalized plan with AI…</p>
          </div>
        )}
        {!loading && plan && <PlanView plan={plan} />}
        {!loading && !plan && (
          <div className="empty-state">
            <p>Your generated plan will appear here.</p>
            <p className="muted">
              Want to see past plans? Visit your <a href="/history">History</a>.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
