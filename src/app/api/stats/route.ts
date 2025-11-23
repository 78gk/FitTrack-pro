import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    // Get user's workout sessions
    const workoutSessions = await db.workoutSession.findMany({
      where: {
        userId: userId
      },
      include: {
        workout: true
      },
      orderBy: {
        date: 'desc'
      }
    })

    // Calculate stats
    const totalWorkouts = workoutSessions.length
    const completedWorkouts = workoutSessions.filter(session => session.completed).length
    const totalMinutes = workoutSessions.reduce((sum, session) => sum + session.duration, 0)
    
    // Calculate current streak (consecutive days with workouts)
    const sortedSessions = workoutSessions.sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    )
    
    let currentStreak = 0
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    for (let i = 0; i < sortedSessions.length; i++) {
      const sessionDate = new Date(sortedSessions[i].date)
      sessionDate.setHours(0, 0, 0, 0)
      
      const daysDiff = Math.floor((today.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24))
      
      if (daysDiff === currentStreak) {
        currentStreak++
      } else {
        break
      }
    }

    // Calculate calories burned (rough estimate: 8 calories per minute per workout)
    const caloriesBurned = totalMinutes * 8

    // Get this week's workouts
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    weekStart.setHours(0, 0, 0, 0)
    
    const thisWeekWorkouts = workoutSessions.filter(session => 
      new Date(session.date) >= weekStart
    )

    return NextResponse.json({
      success: true,
      stats: {
        totalWorkouts,
        completedWorkouts,
        currentStreak,
        totalMinutes,
        caloriesBurned,
        thisWeekWorkouts: thisWeekWorkouts.length,
        weeklyGoal: 5 // Default weekly goal
      }
    })

  } catch (error) {
    console.error('Error fetching user stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user stats' },
      { status: 500 }
    )
  }
}