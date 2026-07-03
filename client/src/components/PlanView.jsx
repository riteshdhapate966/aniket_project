import Markdown, { stripMd } from './Markdown.jsx';

// Presentational component that renders a generated fitness plan.
export default function PlanView({ plan }) {
  if (!plan) return null;
  const p = plan.profile || {};
  const generated = plan.createdAt ? new Date(plan.createdAt).toLocaleString() : null;

  return (
    <div className="plan">
      <div className="plan-header">
        <div>
          <h2>{p.name}'s Fitness Plan</h2>
          {generated && <p className="muted">Generated: {generated}</p>}
        </div>
        <div className="calorie-badge">
          <span className="calorie-value">{plan.dailyCalories}</span>
          <span className="calorie-label">kcal / day</span>
        </div>
      </div>

      <div className="profile-chips">
        <span className="chip">{p.gender}</span>
        <span className="chip">Age {p.age}</span>
        <span className="chip">{p.height} cm</span>
        <span className="chip">{p.weight} kg</span>
        <span className="chip chip-accent">{p.fitnessGoal}</span>
        <span className="chip">{p.activityLevel}</span>
        <span className="chip">{p.workoutDaysPerWeek} days/week</span>
      </div>

      <section className="card">
        <h3>🏋️ Workout Plan</h3>
        <Markdown>{plan.workoutPlan}</Markdown>
      </section>

      <section className="card">
        <h3>🥗 Diet Suggestions</h3>
        <Markdown>{plan.dietSuggestions}</Markdown>
      </section>

      {plan.weeklySchedule?.length > 0 && (
        <section className="card">
          <h3>📅 Weekly Schedule</h3>
          <div className="schedule-grid">
            {plan.weeklySchedule.map((d, i) => (
              <div key={i} className="schedule-day">
                <div className="schedule-day-name">{stripMd(d.day)}</div>
                <div className="schedule-focus">{stripMd(d.focus)}</div>
                <ul>
                  {d.activities?.map((a, j) => (
                    <li key={j}>{stripMd(a)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {plan.fitnessTips?.length > 0 && (
        <section className="card">
          <h3>💡 Fitness Tips</h3>
          <ul className="tips">
            {plan.fitnessTips.map((t, i) => (
              <li key={i}>{stripMd(t)}</li>
            ))}
          </ul>
        </section>
      )}

      {plan.motivationMessage && (
        <section className="card motivation">
          <h3>🔥 Weekly Motivation</h3>
          <p>{stripMd(plan.motivationMessage)}</p>
        </section>
      )}
    </div>
  );
}
