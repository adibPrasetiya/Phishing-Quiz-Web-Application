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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check if quiz exists
    const quiz = await prisma.quiz.findUnique({
      where: { id },
    })

    if (!quiz) {
      return NextResponse.json(
        { error: 'Quiz not found' },
        { status: 404 }
      )
    }

    // Delete all phishing logs for this quiz
    const result = await prisma.phishingLog.deleteMany({
      where: { quizId: id },
    })

    return NextResponse.json(
      {
        message: 'All phishing logs deleted successfully',
        count: result.count
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error deleting phishing logs:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}