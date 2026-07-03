import FitnessPlan from '../models/FitnessPlan.js';
import asyncHandler from '../utils/asyncHandler.js';
import { validateProfile } from '../utils/validate.js';
import { generateFitnessPlan } from '../services/aiService.js';

// POST /api/plans/generate
// Validates the profile, calls the AI, saves and returns the new plan.
export const createPlan = asyncHandler(async (req, res) => {
  const profile = validateProfile(req.body);
  const ai = await generateFitnessPlan(profile);

  const plan = await FitnessPlan.create({
    user: req.user._id,
    profile,
    ...ai,
  });

  res.status(201).json({ plan });
});

// GET /api/plans
// Returns the current user's plans (newest first), lightweight list view.
export const getPlans = asyncHandler(async (req, res) => {
  const plans = await FitnessPlan.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .select('profile dailyCalories createdAt');
  res.json({ plans });
});

// GET /api/plans/:id
export const getPlan = asyncHandler(async (req, res) => {
  const plan = await FitnessPlan.findOne({ _id: req.params.id, user: req.user._id });
  if (!plan) {
    return res.status(404).json({ message: 'Fitness plan not found' });
  }
  res.json({ plan });
});

// DELETE /api/plans/:id
export const deletePlan = asyncHandler(async (req, res) => {
  const plan = await FitnessPlan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!plan) {
    return res.status(404).json({ message: 'Fitness plan not found' });
  }
  res.json({ message: 'Fitness plan deleted', id: req.params.id });
});
