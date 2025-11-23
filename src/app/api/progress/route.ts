import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { userId, weight, bodyFat, measurements, notes } = body

    const progressLog = await db.progressLog.create({
      data: {
        userId,
        weight: weight ? parseFloat(weight) : null,
        bodyFat: bodyFat ? parseFloat(bodyFat) : null,
        measurements: measurements || {},
        notes: notes || ''
      }
    })

    return NextResponse.json({
      success: true,
      progressLog
    })

  } catch (error) {
    console.error('Error creating progress log:', error)
    return NextResponse.json(
      { error: 'Failed to create progress log' },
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

    const progressLogs = await db.progressLog.findMany({
      where: {
        userId: userId
      },
      orderBy: {
        date: 'desc'
      },
      take: 50 // Limit to last 50 entries
    })

    return NextResponse.json({
      success: true,
      progressLogs
    })

  } catch (error) {
    console.error('Error fetching progress logs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch progress logs' },
      { status: 500 }
    )
  }
}