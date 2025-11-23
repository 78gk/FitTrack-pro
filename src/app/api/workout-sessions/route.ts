import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { workoutId, userId, duration, notes } = body

    // Create workout session
    const workoutSession = await db.workoutSession.create({
      data: {
        workoutId,
        userId,
        duration: duration || 0,
        completed: false,
        notes: notes || ''
      },
      include: {
        workout: {
          include: {
            workoutExerciseSessions: {
              include: {
                exercise: true
              }
            }
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      workoutSession
    })

  } catch (error) {
    console.error('Error creating workout session:', error)
    return NextResponse.json(
      { error: 'Failed to create workout session' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const workoutSessions = await db.workoutSession.findMany({
      where: {
        userId: userId
      },
      include: {
        workout: {
          include: {
            workoutExerciseSessions: {
              include: {
                exercise: true
              }
            }
          }
        },
        exerciseSessions: {
          include: {
            exercise: true
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    })

    return NextResponse.json({
      success: true,
      workoutSessions
    })

  } catch (error) {
    console.error('Error fetching workout sessions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch workout sessions' },
      { status: 500 }
    )
  }
}