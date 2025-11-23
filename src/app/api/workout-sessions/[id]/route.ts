import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { completed, duration, notes, exerciseSessions } = body

    // Update workout session
    const workoutSession = await db.workoutSession.update({
      where: { id: params.id },
      data: {
        completed: completed !== undefined ? completed : undefined,
        duration: duration !== undefined ? duration : undefined,
        notes: notes !== undefined ? notes : undefined
      }
    })

    // Update exercise sessions if provided
    if (exerciseSessions && Array.isArray(exerciseSessions)) {
      for (const sessionData of exerciseSessions) {
        if (sessionData.id) {
          // Update existing session
          await db.workoutExerciseSessionLog.update({
            where: { id: sessionData.id },
            data: {
              sets: sessionData.sets,
              reps: sessionData.reps,
              weight: sessionData.weight,
              duration: sessionData.duration,
              completed: sessionData.completed,
              notes: sessionData.notes
            }
          })
        } else {
          // Create new session
          await db.workoutExerciseSessionLog.create({
            data: {
              sessionId: params.id,
              exerciseId: sessionData.exerciseId,
              sets: sessionData.sets,
              reps: sessionData.reps,
              weight: sessionData.weight,
              duration: sessionData.duration,
              restTime: sessionData.restTime,
              completed: sessionData.completed,
              notes: sessionData.notes
            }
          })
        }
      }
    }

    return NextResponse.json({
      success: true,
      workoutSession
    })

  } catch (error) {
    console.error('Error updating workout session:', error)
    return NextResponse.json(
      { error: 'Failed to update workout session' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.workoutSession.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      success: true,
      message: 'Workout session deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting workout session:', error)
    return NextResponse.json(
      { error: 'Failed to delete workout session' },
      { status: 500 }
    )
  }
}