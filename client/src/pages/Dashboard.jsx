import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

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
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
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
      // On success, go straight to the generated plan's view page.
      navigate(`/plans/${res.data.plan._id}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="create-page">
      <div className="create-head">
        <div>
          <h1>Create a Fitness Plan</h1>
          <p className="muted">Fill in your details and let AI build a personalized plan.</p>
        </div>
        <Link to="/history" className="btn btn-ghost">
          ← My Plans
        </Link>
      </div>

      <div className="form-panel">
        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="loading-box">
            <div className="loading-dots">
              <span />
              <span />
              <span />
            </div>
            <p>Crafting your personalized plan with AI…</p>
            <p className="muted small">This usually takes a few seconds. Please don't close the page.</p>
          </div>
        ) : (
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

            <div className="form-row">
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
            </div>

            <label>
              <span className="range-label">
                <span>Workout Days per Week</span>
                <span className="range-pill">{form.workoutDaysPerWeek} days</span>
              </span>
              <input
                type="range"
                name="workoutDaysPerWeek"
                value={form.workoutDaysPerWeek}
                onChange={onChange}
                min="1"
                max="7"
              />
            </label>

            <button className="btn btn-primary btn-block" type="submit">
              Generate Plan
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
