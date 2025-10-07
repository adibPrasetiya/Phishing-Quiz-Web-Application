import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check if log exists
    const log = await prisma.phishingLog.findUnique({
      where: { id },
    })

    if (!log) {
      return NextResponse.json(
        { error: 'Phishing log not found' },
        { status: 404 }
      )
    }

    // Delete the phishing log
    await prisma.phishingLog.delete({
      where: { id },
    })

    return NextResponse.json(
      { message: 'Phishing log deleted successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting phishing log:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
