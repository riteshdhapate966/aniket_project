// Lightweight input validation helpers (no external dependency)

export function assert(condition, message) {
  if (!condition) {
    const err = new Error(message);
    err.statusCode = 400;
    throw err;
  }
}

const GOALS = ['Weight Loss', 'Muscle Gain', 'General Fitness'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const GENDERS = ['Male', 'Female', 'Other'];

export function validateRegister({ name, email, password }) {
  assert(name && name.trim().length >= 2, 'Name must be at least 2 characters');
  assert(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || ''), 'A valid email is required');
  assert(password && password.length >= 6, 'Password must be at least 6 characters');
}

export function validateLogin({ email, password }) {
  assert(email && email.trim(), 'Email is required');
  assert(password, 'Password is required');
}

// Validates and coerces the fitness profile; returns a clean object
export function validateProfile(input = {}) {
  const age = Number(input.age);
  const height = Number(input.height);
  const weight = Number(input.weight);
  const workoutDaysPerWeek = Number(input.workoutDaysPerWeek);

  assert(input.name && input.name.trim(), 'Name is required');
  assert(Number.isFinite(age) && age >= 10 && age <= 100, 'Age must be between 10 and 100');
  assert(GENDERS.includes(input.gender), 'Gender must be Male, Female or Other');
  assert(Number.isFinite(height) && height >= 50 && height <= 300, 'Height (cm) must be between 50 and 300');
  assert(Number.isFinite(weight) && weight >= 20 && weight <= 400, 'Weight (kg) must be between 20 and 400');
  assert(GOALS.includes(input.fitnessGoal), `Fitness goal must be one of: ${GOALS.join(', ')}`);
  assert(LEVELS.includes(input.activityLevel), `Activity level must be one of: ${LEVELS.join(', ')}`);
  assert(
    Number.isFinite(workoutDaysPerWeek) && workoutDaysPerWeek >= 1 && workoutDaysPerWeek <= 7,
    'Workout days per week must be between 1 and 7'
  );

  return {
    name: input.name.trim(),
    age,
    gender: input.gender,
    height,
    weight,
    fitnessGoal: input.fitnessGoal,
    activityLevel: input.activityLevel,
    workoutDaysPerWeek,
  };
}
