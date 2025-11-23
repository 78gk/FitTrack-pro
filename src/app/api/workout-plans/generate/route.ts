import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import ZAI from 'z-ai-web-dev-sdk'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, goals, fitnessLevel, preferences, availableDays, sessionDuration } = body

    // Get user data
    const user = await db.user.findUnique({
      where: { id: userId },
      include: {
        workoutPlans: {
          orderBy: { createdAt: 'desc' },
          take: 3
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Initialize ZAI SDK
    const zai = await ZAI.create()

    // Create personalized workout plan using AI
    const prompt = `
      Create a personalized workout plan for the following user:
      
      User Profile:
      - Age: ${user.age || 'Not specified'}
      - Fitness Level: ${user.fitnessLevel || fitnessLevel}
      - Goals: ${user.goals || goals}
      - Available Days: ${availableDays.join(', ')}
      - Session Duration: ${sessionDuration} minutes
      - Preferences: ${preferences}
      
      Previous Workout Plans: ${JSON.stringify(user.workoutPlans, null, 2)}
      
      Please generate a comprehensive workout plan with:
      1. Plan name and description
      2. Weekly schedule with specific workouts
      3. Exercise details for each workout
      4. Progressive overload considerations
      
      Format the response as JSON with the following structure:
      {
        "name": "Plan Name",
        "description": "Plan description",
        "duration": 8,
        "difficulty": "intermediate",
        "goal": "muscle_gain",
        "workouts": [
          {
            "name": "Workout Name",
            "description": "Workout description",
            "duration": 45,
            "dayOfWeek": 1,
            "exercises": [
              {
                "name": "Exercise Name",
                "muscleGroup": "chest",
                "equipment": "dumbbells",
                "sets": 3,
                "reps": 12,
                "restTime": 60,
                "instructions": "How to perform the exercise"
              }
            ]
          }
        ]
      }
    `

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are an expert fitness trainer and nutritionist with extensive knowledge of exercise science, program design, and progressive overload principles. Create safe, effective, and personalized workout plans.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })

    const aiResponse = completion.choices[0]?.message?.content
    
    if (!aiResponse) {
      throw new Error('No response from AI')
    }

    // Parse AI response
    let workoutPlanData
    try {
      workoutPlanData = JSON.parse(aiResponse)
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError)
      throw new Error('Invalid AI response format')
    }

    // Create workout plan in database
    const workoutPlan = await db.workoutPlan.create({
      data: {
        name: workoutPlanData.name,
        description: workoutPlanData.description,
        duration: workoutPlanData.duration,
        difficulty: workoutPlanData.difficulty,
        goal: workoutPlanData.goal,
        userId: userId,
        isPublic: false
      }
    })

    // Create workouts and associate them with the plan
    for (const workoutData of workoutPlanData.workouts) {
      // Create workout
      const workout = await db.workout.create({
        data: {
          name: workoutData.name,
          description: workoutData.description,
          duration: workoutData.duration,
          difficulty: workoutPlanData.difficulty
        }
      })

      // Create exercises for the workout
      for (const exerciseData of workoutData.exercises) {
        // Check if exercise already exists
        let exercise = await db.exercise.findFirst({
          where: {
            name: exerciseData.name
          }
        })

        if (!exercise) {
          // Create new exercise
          exercise = await db.exercise.create({
            data: {
              name: exerciseData.name,
              muscleGroup: exerciseData.muscleGroup,
              equipment: exerciseData.equipment,
              difficulty: workoutPlanData.difficulty,
              instructions: exerciseData.instructions
            }
          })
        }

        // Create workout exercise session
        await db.workoutExerciseSession.create({
          data: {
            workoutId: workout.id,
            exerciseId: exercise.id,
            sets: exerciseData.sets,
            reps: exerciseData.reps,
            restTime: exerciseData.restTime,
            order: workoutData.exercises.indexOf(exerciseData)
          }
        })
      }

      // Associate workout with plan
      await db.workoutPlanWorkout.create({
        data: {
          workoutId: workout.id,
          planId: workoutPlan.id,
          dayOfWeek: workoutData.dayOfWeek,
          weekNumber: 1,
          order: workoutPlanData.workouts.indexOf(workoutData)
        }
      })
    }

    return NextResponse.json({
      success: true,
      workoutPlan: {
        id: workoutPlan.id,
        name: workoutPlan.name,
        description: workoutPlan.description,
        duration: workoutPlan.duration,
        difficulty: workoutPlan.difficulty,
        goal: workoutPlan.goal,
        workouts: workoutPlanData.workouts
      }
    })

  } catch (error) {
    console.error('Error generating workout plan:', error)
    return NextResponse.json(
      { error: 'Failed to generate workout plan' },
      { status: 500 }
    )
  }
}