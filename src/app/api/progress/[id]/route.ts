import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.progressLog.delete({
      where: { id: params.id }
    })

    return NextResponse.json({
      success: true,
      message: 'Progress entry deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting progress entry:', error)
    return NextResponse.json(
      { error: 'Failed to delete progress entry' },
      { status: 500 }
    )
  }
}