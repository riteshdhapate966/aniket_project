import mongoose from 'mongoose';

// Snapshot of the fitness profile the user submitted for this plan
const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 10, max: 100 },
    gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
    height: { type: Number, required: true, min: 50, max: 300 }, // cm
    weight: { type: Number, required: true, min: 20, max: 400 }, // kg
    fitnessGoal: {
      type: String,
      required: true,
      enum: ['Weight Loss', 'Muscle Gain', 'General Fitness'],
    },
    activityLevel: {
      type: String,
      required: true,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
    },
    workoutDaysPerWeek: { type: Number, required: true, min: 1, max: 7 },
  },
  { _id: false }
);

// A single day entry in the weekly schedule
const scheduleDaySchema = new mongoose.Schema(
  {
    day: String,
    focus: String,
    activities: [String],
  },
  { _id: false }
);

const fitnessPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    profile: { type: profileSchema, required: true },

    // AI generated content
    workoutPlan: { type: String, required: true },
    dietSuggestions: { type: String, required: true },
    dailyCalories: { type: Number, required: true },
    weeklySchedule: { type: [scheduleDaySchema], default: [] },
    fitnessTips: { type: [String], default: [] },
    motivationMessage: { type: String, default: '' },
  },
  { timestamps: true } // createdAt acts as the "Generated Date"
);

export default mongoose.model('FitnessPlan', fitnessPlanSchema);
