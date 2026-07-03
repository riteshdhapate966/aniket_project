import { GoogleGenAI, Type } from '@google/genai';

// JSON schema forces Gemini to return exactly the fields we store/display.
const planSchema = {
  type: Type.OBJECT,
  properties: {
    workoutPlan: {
      type: Type.STRING,
      description: 'A detailed personalized workout plan as readable text with clear sections.',
    },
    dietSuggestions: {
      type: Type.STRING,
      description: 'Basic diet suggestions tailored to the goal, as readable text.',
    },
    dailyCalories: {
      type: Type.NUMBER,
      description: 'Recommended daily calorie intake as a single integer.',
    },
    weeklySchedule: {
      type: Type.ARRAY,
      description: 'A 7-day schedule. Rest days are allowed.',
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.STRING, description: 'Day name, e.g. Monday' },
          focus: { type: Type.STRING, description: 'Focus, e.g. Upper Body, Cardio, Rest' },
          activities: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['day', 'focus', 'activities'],
      },
    },
    fitnessTips: {
      type: Type.ARRAY,
      description: '4-6 concise, actionable fitness tips.',
      items: { type: Type.STRING },
    },
    motivationMessage: {
      type: Type.STRING,
      description: 'A short, uplifting weekly motivation message.',
    },
  },
  required: [
    'workoutPlan',
    'dietSuggestions',
    'dailyCalories',
    'weeklySchedule',
    'fitnessTips',
    'motivationMessage',
  ],
};

function buildPrompt(p) {
  return `Create a personalized fitness plan for the following person.

Profile:
- Name: ${p.name}
- Age: ${p.age}
- Gender: ${p.gender}
- Height: ${p.height} cm
- Weight: ${p.weight} kg
- Fitness Goal: ${p.fitnessGoal}
- Activity/Experience Level: ${p.activityLevel}
- Available workout days per week: ${p.workoutDaysPerWeek}

Requirements:
- Tailor exercise selection and intensity to the experience level.
- The weekly schedule must have exactly 7 days (use Rest days for the days not used for workouts, respecting the ${p.workoutDaysPerWeek} workout days).
- The daily calorie recommendation should reflect the goal (deficit for weight loss, surplus for muscle gain, maintenance for general fitness).
- Keep the language encouraging, practical and safe. Do not include medical disclaimers as separate fields.`;
}

let cachedClient = null;
function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Get a free key at https://aistudio.google.com/app/apikey'
    );
    err.statusCode = 503;
    throw err;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey });
  }
  return cachedClient;
}

// Generates a structured fitness plan from a validated profile.
export async function generateFitnessPlan(profile) {
  const ai = getClient();
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  let response;
  try {
    response = await ai.models.generateContent({
      model,
      contents: buildPrompt(profile),
      config: {
        systemInstruction:
          'You are a certified fitness coach and nutritionist. Produce safe, realistic, personalized plans.',
        responseMimeType: 'application/json',
        responseSchema: planSchema,
        temperature: 0.8,
      },
    });
  } catch (err) {
    const wrapped = new Error(`AI generation failed: ${err.message || 'unknown error'}`);
    wrapped.statusCode = 502;
    throw wrapped;
  }

  const text = response.text;
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    const err = new Error('AI returned an unexpected response. Please try again.');
    err.statusCode = 502;
    throw err;
  }

  // Normalize / harden the parsed output before it reaches the DB.
  return {
    workoutPlan: String(data.workoutPlan || '').trim(),
    dietSuggestions: String(data.dietSuggestions || '').trim(),
    dailyCalories: Math.round(Number(data.dailyCalories) || 0),
    weeklySchedule: Array.isArray(data.weeklySchedule)
      ? data.weeklySchedule.slice(0, 7).map((d) => ({
          day: String(d.day || ''),
          focus: String(d.focus || ''),
          activities: Array.isArray(d.activities) ? d.activities.map(String) : [],
        }))
      : [],
    fitnessTips: Array.isArray(data.fitnessTips) ? data.fitnessTips.map(String) : [],
    motivationMessage: String(data.motivationMessage || '').trim(),
  };
}

export default generateFitnessPlan;
