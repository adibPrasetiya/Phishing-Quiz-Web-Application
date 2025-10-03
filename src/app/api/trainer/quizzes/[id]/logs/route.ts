import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const logs = await prisma.phishingLog.findMany({
      where: { quizId: id },
      orderBy: { emailSubmittedAt: 'desc' },
    })

    return NextResponse.json({ logs })
  } catch (error) {
    console.error('Error fetching phishing logs:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}