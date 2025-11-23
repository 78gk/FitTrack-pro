import { db } from '../src/lib/db'

const exercises = [
  {
    name: 'Push-ups',
    description: 'Classic bodyweight exercise for chest, shoulders, and triceps',
    muscleGroup: 'chest',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: 'Start in a plank position with hands slightly wider than shoulder-width. Lower your body until your chest nearly touches the floor, then push back up to the starting position.'
  },
  {
    name: 'Squats',
    description: 'Fundamental lower body exercise for quads, glutes, and hamstrings',
    muscleGroup: 'legs',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: 'Stand with feet shoulder-width apart. Lower your body by bending your knees and hips as if sitting back into a chair. Keep your chest up and knees behind your toes.'
  },
  {
    name: 'Deadlifts',
    description: 'Compound exercise for back, glutes, and hamstrings',
    muscleGroup: 'back',
    equipment: 'barbell',
    difficulty: 'intermediate',
    instructions: 'Stand with feet hip-width apart, barbell over mid-foot. Bend at hips and knees to grasp the bar. Lift by extending hips and knees, keeping back straight.'
  },
  {
    name: 'Bench Press',
    description: 'Primary chest exercise using barbell or dumbbells',
    muscleGroup: 'chest',
    equipment: 'barbell',
    difficulty: 'intermediate',
    instructions: 'Lie on a bench with feet flat on floor. Grip the bar with hands slightly wider than shoulder-width. Lower the bar to your chest, then press it back up.'
  },
  {
    name: 'Pull-ups',
    description: 'Upper body exercise for back and biceps',
    muscleGroup: 'back',
    equipment: 'bodyweight',
    difficulty: 'intermediate',
    instructions: 'Hang from a bar with palms facing away, hands slightly wider than shoulder-width. Pull your body up until your chin is over the bar, then lower back down.'
  },
  {
    name: 'Plank',
    description: 'Core strengthening exercise',
    muscleGroup: 'core',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: 'Hold a push-up position with your forearms on the ground. Keep your body in a straight line from head to heels, engaging your core muscles.'
  },
  {
    name: 'Lunges',
    description: 'Single-leg exercise for legs and glutes',
    muscleGroup: 'legs',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: 'Step forward with one leg and lower your hips until both knees are bent at 90 degrees. Push back to the starting position and repeat with the other leg.'
  },
  {
    name: 'Shoulder Press',
    description: 'Overhead press for shoulder development',
    muscleGroup: 'shoulders',
    equipment: 'dumbbells',
    difficulty: 'intermediate',
    instructions: 'Sit or stand with dumbbells at shoulder height. Press the weights overhead until arms are fully extended, then lower back to shoulder height.'
  },
  {
    name: 'Bicep Curls',
    description: 'Isolation exercise for biceps',
    muscleGroup: 'arms',
    equipment: 'dumbbells',
    difficulty: 'beginner',
    instructions: 'Stand with dumbbells in hands, palms facing forward. Curl the weights up toward your shoulders, then lower back down with control.'
  },
  {
    name: 'Running',
    description: 'Cardiovascular exercise for endurance and fat loss',
    muscleGroup: 'cardio',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: 'Run at a comfortable pace, maintaining good posture with relaxed shoulders and arms swinging naturally at your sides.'
  },
  {
    name: 'Cycling',
    description: 'Low-impact cardio exercise',
    muscleGroup: 'cardio',
    equipment: 'machine',
    difficulty: 'beginner',
    instructions: 'Sit on the bike with proper seat height. Pedal at a steady pace, maintaining good posture and adjusting resistance as needed.'
  },
  {
    name: 'Jumping Jacks',
    description: 'Bodyweight cardio exercise',
    muscleGroup: 'cardio',
    equipment: 'bodyweight',
    difficulty: 'beginner',
    instructions: 'Jump while spreading your legs shoulder-width apart and raising your arms overhead. Return to starting position and repeat.'
  }
]

async function seedExercises() {
  try {
    console.log('Seeding exercises...')
    
    for (const exercise of exercises) {
      const existingExercise = await db.exercise.findFirst({
        where: { name: exercise.name }
      })
      
      if (!existingExercise) {
        await db.exercise.create({
          data: exercise
        })
        console.log(`Created exercise: ${exercise.name}`)
      } else {
        console.log(`Exercise already exists: ${exercise.name}`)
      }
    }
    
    console.log('Exercises seeded successfully!')
  } catch (error) {
    console.error('Error seeding exercises:', error)
  } finally {
    await db.$disconnect()
  }
}

seedExercises()