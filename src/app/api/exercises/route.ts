import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const muscleGroup = searchParams.get('muscleGroup')
    const equipment = searchParams.get('equipment')
    const difficulty = searchParams.get('difficulty')

    // Build filter conditions
    const whereCondition: any = {}
    
    if (muscleGroup && muscleGroup !== 'all') {
      whereCondition.muscleGroup = muscleGroup
    }
    
    if (equipment && equipment !== 'all') {
      whereCondition.equipment = equipment
    }
    
    if (difficulty && difficulty !== 'all') {
      whereCondition.difficulty = difficulty
    }

    const exercises = await db.exercise.findMany({
      where: whereCondition,
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json({
      success: true,
      exercises
    })

  } catch (error) {
    console.error('Error fetching exercises:', error)
    return NextResponse.json(
      { error: 'Failed to fetch exercises' },
      { status: 500 }
    )
  }
}