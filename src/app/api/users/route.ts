import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name, age, height, weight, fitnessLevel, goals } = body

    // Create or update user
    const user = await db.user.upsert({
      where: { email },
      update: {
        name,
        age,
        height,
        weight,
        fitnessLevel,
        goals
      },
      create: {
        email,
        name,
        age,
        height,
        weight,
        fitnessLevel,
        goals
      }
    })

    return NextResponse.json({
      success: true,
      user
    })

  } catch (error) {
    console.error('Error creating/updating user:', error)
    return NextResponse.json(
      { error: 'Failed to create/update user' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const user = await db.user.findUnique({
      where: { email },
      include: {
        workoutPlans: {
          orderBy: { createdAt: 'desc' },
          take: 5
        },
        workoutSessions: {
          orderBy: { date: 'desc' },
          take: 10
        }
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      user
    })

  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    )
  }
}