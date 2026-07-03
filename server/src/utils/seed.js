// Seeds a demo user (and one sample fitness plan) for testing.
// Run with: npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import FitnessPlan from '../models/FitnessPlan.js';

const DEMO = {
  name: 'Demo User',
  email: 'demo@fitness.app',
  password: 'password123',
};

async function run() {
  await connectDB(process.env.MONGODB_URI);

  let user = await User.findOne({ email: DEMO.email });
  if (!user) {
    user = await User.create(DEMO);
    console.log(`[seed] Created demo user: ${DEMO.email} / ${DEMO.password}`);
  } else {
    console.log(`[seed] Demo user already exists: ${DEMO.email}`);
  }

  const existingPlans = await FitnessPlan.countDocuments({ user: user._id });
  if (existingPlans === 0) {
    await FitnessPlan.create({
      user: user._id,
      profile: {
        name: 'Demo User',
        age: 28,
        gender: 'Male',
        height: 178,
        weight: 82,
        fitnessGoal: 'Weight Loss',
        activityLevel: 'Beginner',
        workoutDaysPerWeek: 4,
      },
      workoutPlan:
        'Sample plan: 4-day full-body split focused on fat loss.\n\nDay A – Full Body Strength\n- Goblet Squat 3x12\n- Push-ups 3x10\n- Dumbbell Row 3x12\n- Plank 3x30s\n\nDay B – Cardio + Core\n- 25 min brisk walk / light jog\n- Bicycle Crunches 3x15\n- Mountain Climbers 3x20',
      dietSuggestions:
        'Prioritize a modest calorie deficit. Emphasize lean protein (chicken, fish, eggs, legumes), vegetables, and whole grains. Limit sugary drinks and fried foods. Drink 2-3L of water daily.',
      dailyCalories: 2100,
      weeklySchedule: [
        { day: 'Monday', focus: 'Full Body Strength', activities: ['Goblet Squat', 'Push-ups', 'Rows'] },
        { day: 'Tuesday', focus: 'Cardio + Core', activities: ['Brisk walk', 'Core circuit'] },
        { day: 'Wednesday', focus: 'Rest', activities: ['Light stretching'] },
        { day: 'Thursday', focus: 'Full Body Strength', activities: ['Lunges', 'Overhead press', 'Plank'] },
        { day: 'Friday', focus: 'Cardio + Core', activities: ['Cycling', 'Bicycle crunches'] },
        { day: 'Saturday', focus: 'Active Recovery', activities: ['Walk', 'Mobility'] },
        { day: 'Sunday', focus: 'Rest', activities: ['Rest'] },
      ],
      fitnessTips: [
        'Warm up 5-10 minutes before every session.',
        'Progressively increase weight or reps each week.',
        'Aim for 7-8 hours of sleep for recovery.',
        'Track your meals to stay in a deficit.',
      ],
      motivationMessage: 'Small consistent steps beat occasional big efforts. You have got this—show up this week!',
    });
    console.log('[seed] Created a sample fitness plan for the demo user.');
  } else {
    console.log('[seed] Demo user already has fitness plans; skipping sample plan.');
  }

  await mongoose.disconnect();
  console.log('[seed] Done.');
}

run().catch(async (err) => {
  console.error('[seed] Failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
